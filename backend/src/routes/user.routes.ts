import { Router, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticateToken, AuthRequest } from '../middleware/auth.middleware';

const router = Router();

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
