import { Router, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticateToken, AuthRequest } from '../middleware/auth.middleware';

const router = Router();

// GET /api/transactions — foydalanuvchining barcha tranzaksiyalari
// (yangi qurilmada login qilganda to'liq tarixni tortib olish uchun)
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user!.id },
      orderBy: { date: 'desc' },
    });
    res.json(
      transactions.map((t) => ({
        uuid: t.clientUuid,
        type: t.type,
        categoryId: t.categoryId,
        categoryName: t.categoryName,
        amount: t.amount,
        note: t.note ?? '',
        date: t.date,
        createdAt: t.createdAt.toISOString(),
      })),
    );
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Tranzaksiyalarni olishda xato' });
  }
});

// POST /api/transactions — sync_queue CREATE (idempotent upsert, uuid bo'yicha)
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { uuid, type, categoryId, categoryName, amount, note, date, createdAt } = req.body ?? {};
    if (!uuid || !type || amount === undefined || !date) {
      return res.status(400).json({ message: "uuid, type, amount, date majburiy" });
    }

    const tx = await prisma.transaction.upsert({
      where: { userId_clientUuid: { userId: req.user!.id, clientUuid: uuid } },
      update: {
        type, categoryId, categoryName, amount: Number(amount),
        note: note ?? null, date,
      },
      create: {
        clientUuid: uuid,
        userId: req.user!.id,
        type, categoryId, categoryName, amount: Number(amount),
        note: note ?? null,
        date,
        createdAt: createdAt ? new Date(createdAt) : undefined,
      },
    });

    res.status(201).json({ id: tx.id, uuid: tx.clientUuid });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Tranzaksiyani saqlashda xato' });
  }
});

// PUT /api/transactions/:uuid — tahrirlash (kelajakda kerak bo'lsa)
router.put('/:uuid', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { type, categoryId, categoryName, amount, note, date } = req.body ?? {};
    const result = await prisma.transaction.updateMany({
      where: { userId: req.user!.id, clientUuid: req.params.uuid },
      data: {
        ...(type !== undefined && { type }),
        ...(categoryId !== undefined && { categoryId }),
        ...(categoryName !== undefined && { categoryName }),
        ...(amount !== undefined && { amount: Number(amount) }),
        ...(note !== undefined && { note }),
        ...(date !== undefined && { date }),
      },
    });
    if (result.count === 0) {
      return res.status(404).json({ message: 'Tranzaksiya topilmadi' });
    }
    res.json({ message: 'Yangilandi' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Yangilashda xato' });
  }
});

// DELETE /api/transactions/:uuid
router.delete('/:uuid', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.transaction.deleteMany({
      where: { userId: req.user!.id, clientUuid: req.params.uuid },
    });
    res.json({ message: "O'chirildi" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "O'chirishda xato" });
  }
});

export default router;
