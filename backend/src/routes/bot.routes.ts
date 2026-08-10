import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('JWT_SECRET environment variable is not set');

const BOT_SECRET = process.env.BOT_SECRET;
if (!BOT_SECRET) {
  // Bot — ixtiyoriy integratsiya. Kalit bo'lmasa faqat /api/bot o'chadi,
  // ilova ishlatadigan asosiy API ishlashda davom etadi.
  console.warn('[bot] BOT_SECRET o\'rnatilmagan — /api/bot routelari o\'chirilgan');
}

/**
 * Telegram bot serverini tanish uchun umumiy maxfiy kalit.
 * Bot ishonchli mijoz — u foydalanuvchi nomidan JWT so'raydi.
 */
function requireBotSecret(req: Request, res: Response, next: NextFunction): void {
  if (!BOT_SECRET) {
    res.status(503).json({ message: 'Bot integratsiyasi sozlanmagan' });
    return;
  }
  const secret = req.headers['x-bot-secret'];
  if (secret !== BOT_SECRET) {
    res.status(401).json({ message: 'Invalid bot secret' });
    return;
  }
  next();
}

function normalizePhone(raw: string): string {
  return raw.replace(/[^\d+]/g, '');
}

function issueToken(userId: string): string {
  return jwt.sign({ id: userId }, JWT_SECRET!, { expiresIn: '30d' });
}

function publicUser(u: {
  id: string;
  phone: string | null;
  telegramId: string | null;
  firstName: string;
  familyName: string | null;
  language: string;
  reportEnabled: boolean;
  reportHour: number;
}) {
  return {
    id: u.id,
    phone: u.phone,
    telegramId: u.telegramId,
    firstName: u.firstName,
    familyName: u.familyName,
    language: u.language,
    reportEnabled: u.reportEnabled,
    reportHour: u.reportHour,
    // Ilovaga kira oladimi? (telefon + parol o'rnatilganmi)
    linkedToApp: u.phone !== null,
  };
}

/**
 * Bot hisobidagi yozuvlarni ilova hisobiga ko'chiradi, so'ng bo'shab qolgan
 * bot hisobini o'chiradi va telegramId'ni ilova hisobiga biriktiradi.
 *
 * Ilova hisobida shu clientUuid allaqachon bo'lsa, o'sha yozuv ko'chirilmaydi —
 * @@unique([userId, clientUuid]) buzilmasligi uchun; u bot hisobi bilan birga
 * o'chib ketadi (nusxasi ilovada saqlanib qoladi).
 */
async function mergeBotAccountInto(
  botUserId: string,
  appUserId: string,
  telegramId: string,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const [botTxs, botSavings, appTxs, appSavings] = await Promise.all([
      tx.transaction.findMany({ where: { userId: botUserId } }),
      tx.saving.findMany({ where: { userId: botUserId } }),
      tx.transaction.findMany({
        where: { userId: appUserId },
        select: { clientUuid: true },
      }),
      tx.saving.findMany({
        where: { userId: appUserId },
        select: { clientUuid: true },
      }),
    ]);

    const appTxUuids = new Set(appTxs.map((t) => t.clientUuid));
    const appSavingUuids = new Set(appSavings.map((s) => s.clientUuid));

    const movableTxIds = botTxs
      .filter((t) => !appTxUuids.has(t.clientUuid))
      .map((t) => t.id);
    const movableSavingIds = botSavings
      .filter((s) => !appSavingUuids.has(s.clientUuid))
      .map((s) => s.id);

    if (movableTxIds.length > 0) {
      await tx.transaction.updateMany({
        where: { id: { in: movableTxIds } },
        data: { userId: appUserId },
      });
    }
    if (movableSavingIds.length > 0) {
      await tx.saving.updateMany({
        where: { id: { in: movableSavingIds } },
        data: { userId: appUserId },
      });
    }

    await tx.user.delete({ where: { id: botUserId } });
    await tx.user.update({
      where: { id: appUserId },
      data: { telegramId },
    });
  });
}

/**
 * GET /api/bot/user?telegramId=...
 * Mavjud hisobni qaytaradi. Yaratmaydi — hisob bo'lmasa 404.
 * Bot shu orqali "ro'yxatdan o'tganmi?" ni tekshiradi.
 */
router.get('/user', requireBotSecret, async (req: Request, res: Response) => {
  try {
    const telegramId = String(req.query.telegramId ?? '');
    if (!telegramId) {
      return res.status(400).json({ message: 'telegramId majburiy' });
    }

    const user = await prisma.user.findUnique({ where: { telegramId } });
    if (!user) return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });

    res.json({ token: issueToken(user.id), user: publicUser(user) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Foydalanuvchini olishda xato' });
  }
});

/**
 * POST /api/bot/auth
 * Telegram foydalanuvchisi uchun hisob topadi yoki yaratadi va JWT qaytaradi.
 * Bot shundan keyin oddiy /api/transactions, /api/savings routelariga
 * shu JWT bilan murojaat qiladi — ilova bilan bir xil yo'l.
 */
router.post('/auth', requireBotSecret, async (req: Request, res: Response) => {
  try {
    const { telegramId, firstName, familyName, language } = req.body ?? {};
    if (!telegramId || !firstName) {
      return res.status(400).json({ message: 'telegramId va firstName majburiy' });
    }

    const tgId = String(telegramId);
    let user = await prisma.user.findUnique({ where: { telegramId: tgId } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          telegramId: tgId,
          firstName,
          familyName: familyName || null,
          language: language || 'uz',
        },
      });
    }

    res.json({ token: issueToken(user.id), user: publicUser(user) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Bot autentifikatsiyasida xato' });
  }
});

/**
 * POST /api/bot/link
 * Telegram hisobini mavjud ilova hisobiga (telefon + parol) biriktiradi.
 * Bundan keyin ikkala mijoz bitta hisobni ko'radi.
 */
router.post('/link', requireBotSecret, async (req: Request, res: Response) => {
  try {
    const { telegramId, phone, password } = req.body ?? {};
    if (!telegramId || !phone || !password) {
      return res
        .status(400)
        .json({ message: 'telegramId, phone va password majburiy' });
    }

    const tgId = String(telegramId);
    const normalizedPhone = normalizePhone(phone);

    const appUser = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
    if (!appUser || !appUser.password) {
      return res.status(400).json({ message: "Noto'g'ri telefon yoki parol" });
    }

    const isMatch = await bcrypt.compare(password, appUser.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Noto'g'ri telefon yoki parol" });
    }

    if (appUser.telegramId && appUser.telegramId !== tgId) {
      return res
        .status(409)
        .json({ message: 'Bu hisobga boshqa Telegram akkaunt ulangan' });
    }

    // Shu telegram id bilan alohida bot hisobi bormi?
    const botUser = await prisma.user.findUnique({ where: { telegramId: tgId } });

    if (botUser && botUser.id !== appUser.id) {
      await mergeBotAccountInto(botUser.id, appUser.id, tgId);
    } else if (!appUser.telegramId) {
      await prisma.user.update({
        where: { id: appUser.id },
        data: { telegramId: tgId },
      });
    }

    const merged = await prisma.user.findUnique({ where: { id: appUser.id } });
    res.json({ token: issueToken(appUser.id), user: publicUser(merged!) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Hisobni bog\'lashda xato' });
  }
});

/**
 * POST /api/bot/link-verified-phone
 *
 * Telegram "Raqamni ulashish" tugmasi orqali kelgan raqam bilan bog'laydi.
 * Parol so'ralmaydi: raqamni foydalanuvchi yozmaydi — Telegram yuboradi va
 * u o'sha raqamni SMS bilan allaqachon tasdiqlagan. Bot o'z tomonida
 * kontakt yuboruvchining o'ziniki ekanini tekshiradi (contact.user_id).
 *
 * Shu raqamli ilova hisobi bo'lmasa — hozirgi bot hisobiga raqam
 * biriktiriladi (keyin ilovaga parol o'rnatib kirishi mumkin).
 */
router.post('/link-verified-phone', requireBotSecret, async (req: Request, res: Response) => {
  try {
    const { telegramId, phone } = req.body ?? {};
    if (!telegramId || !phone) {
      return res.status(400).json({ message: 'telegramId va phone majburiy' });
    }

    const tgId = String(telegramId);
    const normalizedPhone = normalizePhone(phone);

    const [appUser, botUser] = await Promise.all([
      prisma.user.findUnique({ where: { phone: normalizedPhone } }),
      prisma.user.findUnique({ where: { telegramId: tgId } }),
    ]);

    // Raqam allaqachon boshqa Telegram akkauntga biriktirilgan
    if (appUser?.telegramId && appUser.telegramId !== tgId) {
      return res
        .status(409)
        .json({ message: 'Bu raqamga boshqa Telegram akkaunt ulangan' });
    }

    // 1) Shu raqamli ilova hisobi yo'q — bot hisobiga raqamni yozamiz
    if (!appUser) {
      if (!botUser) {
        return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });
      }
      const updated = await prisma.user.update({
        where: { id: botUser.id },
        data: { phone: normalizedPhone },
      });
      return res.json({
        token: issueToken(updated.id),
        user: publicUser(updated),
        merged: false,
      });
    }

    // 2) Ilova hisobi bor va bu allaqachon o'sha hisob
    if (botUser && botUser.id === appUser.id) {
      return res.json({
        token: issueToken(appUser.id),
        user: publicUser(appUser),
        merged: false,
      });
    }

    // 3) Ikkita alohida hisob — bot yozuvlarini ilova hisobiga ko'chiramiz
    if (botUser) {
      await mergeBotAccountInto(botUser.id, appUser.id, tgId);
    } else {
      await prisma.user.update({
        where: { id: appUser.id },
        data: { telegramId: tgId },
      });
    }

    const merged = await prisma.user.findUnique({ where: { id: appUser.id } });
    res.json({
      token: issueToken(appUser.id),
      user: publicUser(merged!),
      merged: Boolean(botUser),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Hisobni bog'lashda xato" });
  }
});

/**
 * POST /api/bot/set-credentials
 * Botdan ochilgan (telefonsiz) hisobga telefon + parol qo'shadi —
 * shundan keyin foydalanuvchi ilovaga ham kira oladi.
 */
router.post('/set-credentials', requireBotSecret, async (req: Request, res: Response) => {
  try {
    const { telegramId, phone, password } = req.body ?? {};
    if (!telegramId || !phone || !password) {
      return res
        .status(400)
        .json({ message: 'telegramId, phone va password majburiy' });
    }
    if (String(password).length < 6) {
      return res
        .status(400)
        .json({ message: "Parol kamida 6 belgidan iborat bo'lishi kerak" });
    }

    const tgId = String(telegramId);
    const normalizedPhone = normalizePhone(phone);

    const user = await prisma.user.findUnique({ where: { telegramId: tgId } });
    if (!user) {
      return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });
    }

    const phoneOwner = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
    });
    if (phoneOwner && phoneOwner.id !== user.id) {
      return res.status(409).json({
        message: 'Bu raqam band. Mavjud hisobga ulash uchun /ulash dan foydalaning',
      });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        phone: normalizedPhone,
        password: await bcrypt.hash(password, 10),
      },
    });

    res.json({ user: publicUser(updated) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Ma'lumotlarni saqlashda xato" });
  }
});

/**
 * PUT /api/bot/language — foydalanuvchi tilini saqlash
 */
router.put('/language', requireBotSecret, async (req: Request, res: Response) => {
  try {
    const { telegramId, language } = req.body ?? {};
    if (!telegramId || !language) {
      return res.status(400).json({ message: 'telegramId va language majburiy' });
    }
    await prisma.user.updateMany({
      where: { telegramId: String(telegramId) },
      data: { language },
    });
    res.json({ message: 'ok' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Tilni saqlashda xato' });
  }
});

/**
 * PUT /api/bot/report-settings — kunlik hisobot yoqish/o'chirish va vaqti
 */
router.put('/report-settings', requireBotSecret, async (req: Request, res: Response) => {
  try {
    const { telegramId, reportEnabled, reportHour } = req.body ?? {};
    if (!telegramId) {
      return res.status(400).json({ message: 'telegramId majburiy' });
    }
    if (
      reportHour !== undefined &&
      (!Number.isInteger(reportHour) || reportHour < 0 || reportHour > 23)
    ) {
      return res.status(400).json({ message: 'reportHour 0–23 oralig\'ida bo\'lishi kerak' });
    }

    const data: Record<string, any> = {};
    if (reportEnabled !== undefined) data.reportEnabled = Boolean(reportEnabled);
    if (reportHour !== undefined) data.reportHour = reportHour;

    const user = await prisma.user.findUnique({
      where: { telegramId: String(telegramId) },
    });
    if (!user) return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });

    const updated = await prisma.user.update({ where: { id: user.id }, data });
    res.json({ user: publicUser(updated) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sozlamani saqlashda xato' });
  }
});

/**
 * GET /api/bot/report-users?hour=21
 * Shu soatda kunlik hisobot kutayotgan foydalanuvchilar (scheduler uchun).
 */
router.get('/report-users', requireBotSecret, async (req: Request, res: Response) => {
  try {
    const hour = Number(req.query.hour);
    if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
      return res.status(400).json({ message: 'hour 0–23 oralig\'ida bo\'lishi kerak' });
    }

    const users = await prisma.user.findMany({
      where: { reportEnabled: true, reportHour: hour, telegramId: { not: null } },
    });
    res.json(users.map(publicUser));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Foydalanuvchilarni olishda xato' });
  }
});

/**
 * GET /api/bot/report-data?telegramId=...&from=ISO&to=ISO
 * Kunlik hisobot uchun bir foydalanuvchining davr ma'lumotlari.
 */
router.get('/report-data', requireBotSecret, async (req: Request, res: Response) => {
  try {
    const telegramId = String(req.query.telegramId ?? '');
    const from = String(req.query.from ?? '');
    const to = String(req.query.to ?? '');
    if (!telegramId || !from || !to) {
      return res.status(400).json({ message: 'telegramId, from, to majburiy' });
    }

    const user = await prisma.user.findUnique({ where: { telegramId } });
    if (!user) return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });

    const [transactions, savings] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId: user.id, date: { gte: from, lte: to } },
        orderBy: { date: 'desc' },
      }),
      prisma.saving.findMany({
        where: {
          userId: user.id,
          createdAt: { gte: new Date(from), lte: new Date(to) },
        },
      }),
    ]);

    res.json({
      user: publicUser(user),
      transactions: transactions.map((t) => ({
        uuid: t.clientUuid,
        type: t.type,
        categoryId: t.categoryId,
        categoryName: t.categoryName,
        amount: t.amount,
        note: t.note ?? '',
        date: t.date,
        createdAt: t.createdAt.toISOString(),
      })),
      savings: savings.map((s) => ({
        uuid: s.clientUuid,
        amount: s.amount,
        fromMonth: s.fromMonth,
        note: s.note ?? '',
        createdAt: s.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Hisobot ma'lumotlarini olishda xato" });
  }
});

export default router;
