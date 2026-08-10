import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('JWT_SECRET environment variable is not set');

function normalizePhone(raw: string): string {
  return raw.replace(/[^\d+]/g, '');
}

router.post('/register', async (req: Request, res: Response) => {
  try {
    const { phone, password, firstName, familyName } = req.body;

    if (!phone || !password || !firstName) {
      return res
        .status(400)
        .json({ message: 'Telefon, parol va ism majburiy' });
    }
    if (String(password).length < 6) {
      return res
        .status(400)
        .json({ message: 'Parol kamida 6 belgidan iborat bo\'lishi kerak' });
    }

    const normalizedPhone = normalizePhone(phone);

    const existing = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
    if (existing) {
      return res.status(400).json({ message: 'Bu raqam bilan foydalanuvchi mavjud' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        phone: normalizedPhone,
        password: hashedPassword,
        firstName,
        familyName: familyName || null,
      },
    });

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        phone: user.phone,
        firstName: user.firstName,
        familyName: user.familyName,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ro\'yxatdan o\'tishda server xatosi' });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ message: 'Telefon va parol majburiy' });
    }

    const normalizedPhone = normalizePhone(phone);
    const user = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
    // password null bo'lishi mumkin — botdan ochilgan, hali ilovaga ulanmagan hisob
    if (!user || !user.password) {
      return res.status(400).json({ message: 'Noto\'g\'ri telefon yoki parol' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Noto\'g\'ri telefon yoki parol' });
    }

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '30d' });

    res.json({
      token,
      user: {
        id: user.id,
        phone: user.phone,
        firstName: user.firstName,
        familyName: user.familyName,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Kirishda server xatosi' });
  }
});

export default router;
