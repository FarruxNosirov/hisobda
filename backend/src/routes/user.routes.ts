import { Router, Response } from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../lib/prisma';
import { authenticateToken, AuthRequest } from '../middleware/auth.middleware';

const router = Router();

function normalizePhone(raw: string): string {
  return raw.replace(/[^\d+]/g, '');
}

// GET /api/users/profile — joriy foydalanuvchi
router.get('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });
    res.json({
      id: user.id,
      phone: user.phone,
      firstName: user.firstName,
      familyName: user.familyName,
      createdAt: user.createdAt,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Profilni olishda xato' });
  }
});

/**
 * POST /api/users — sync_queue orqali keladigan generic "CREATE" chaqiruvi.
 * Backend'da foydalanuvchi allaqachon /auth/register orqali yaratilgan —
 * bu shunchaki mavjud profilni (ism/familiya) moslashtiradi, idempotent.
 */
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { firstName, familyName } = req.body ?? {};
    const data: Record<string, any> = {};
    if (firstName) data.firstName = firstName;
    if (familyName !== undefined) data.familyName = familyName || null;

    const user = Object.keys(data).length
      ? await prisma.user.update({ where: { id: req.user!.id }, data })
      : await prisma.user.findUnique({ where: { id: req.user!.id } });

    res.status(200).json({ id: user?.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Profilni yangilashda xato' });
  }
});

/**
 * PUT /api/users/profile — ism va familiyani o'zgartirish
 */
router.put('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { firstName, familyName } = req.body ?? {};
    if (!firstName || !String(firstName).trim()) {
      return res.status(400).json({ message: 'Ism majburiy' });
    }

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        firstName: String(firstName).trim().slice(0, 50),
        familyName: familyName ? String(familyName).trim().slice(0, 50) : null,
      },
    });

    res.json({
      id: user.id,
      phone: user.phone,
      firstName: user.firstName,
      familyName: user.familyName,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Profilni yangilashda xato' });
  }
});

/**
 * PUT /api/users/phone — telefon raqamni o'zgartirish.
 * Raqam — hisobga kirish kaliti, shuning uchun joriy parol so'raladi.
 */
router.put('/phone', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { phone, currentPassword } = req.body ?? {};
    if (!phone) return res.status(400).json({ message: 'Telefon majburiy' });

    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });

    // Paroli bor hisobda raqamni almashtirish uchun parol tasdiqlanadi
    if (user.password) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Joriy parolni kiriting' });
      }
      const ok = await bcrypt.compare(currentPassword, user.password);
      if (!ok) return res.status(400).json({ message: "Parol noto'g'ri" });
    }

    const normalized = normalizePhone(phone);
    const taken = await prisma.user.findUnique({ where: { phone: normalized } });
    if (taken && taken.id !== user.id) {
      return res.status(409).json({ message: 'Bu raqam boshqa hisobga biriktirilgan' });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { phone: normalized },
    });

    res.json({
      id: updated.id,
      phone: updated.phone,
      firstName: updated.firstName,
      familyName: updated.familyName,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Raqamni yangilashda xato' });
  }
});

/**
 * PUT /api/users/password — parolni o'zgartirish.
 * Botdan ochilgan, hali paroli yo'q hisobda joriy parol so'ralmaydi.
 */
router.put('/password', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body ?? {};
    if (!newPassword || String(newPassword).length < 6) {
      return res
        .status(400)
        .json({ message: "Yangi parol kamida 6 belgidan iborat bo'lishi kerak" });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });

    if (user.password) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Joriy parolni kiriting' });
      }
      const ok = await bcrypt.compare(currentPassword, user.password);
      if (!ok) return res.status(400).json({ message: "Joriy parol noto'g'ri" });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(newPassword, 10) },
    });

    res.json({ message: 'Parol yangilandi' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Parolni yangilashda xato' });
  }
});

// PUT /api/users/:id — profil tahrirlash (ism/familiya)
router.put('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { firstName, familyName } = req.body ?? {};
    const data: Record<string, any> = {};
    if (firstName) data.firstName = firstName;
    if (familyName !== undefined) data.familyName = familyName || null;

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data,
    });
    res.json({ id: user.id, firstName: user.firstName, familyName: user.familyName });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Profilni yangilashda xato' });
  }
});

// DELETE /api/users/:id — o'z hisobini o'chirish (cascade: transactions, savings)
router.delete('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.user.delete({ where: { id: req.user!.id } });
    res.json({ message: "Hisob o'chirildi" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Hisobni o'chirishda xato" });
  }
});

export default router;
