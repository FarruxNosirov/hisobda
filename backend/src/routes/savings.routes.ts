import { Router, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticateToken, AuthRequest } from '../middleware/auth.middleware';

const router = Router();

// GET /api/savings
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const savings = await prisma.saving.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(
      savings.map((s) => ({
        uuid: s.clientUuid,
        amount: s.amount,
        fromMonth: s.fromMonth,
        note: s.note ?? '',
        createdAt: s.createdAt.toISOString(),
      })),
    );
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sandiq tarixini olishda xato' });
  }
});

// POST /api/savings — sync_queue CREATE (idempotent upsert)
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { uuid, amount, fromMonth, note, createdAt } = req.body ?? {};
    if (!uuid || amount === undefined || !fromMonth) {
      return res.status(400).json({ message: 'uuid, amount, fromMonth majburiy' });
    }

    const saving = await prisma.saving.upsert({
      where: { userId_clientUuid: { userId: req.user!.id, clientUuid: uuid } },
      update: { amount: Number(amount), fromMonth, note: note ?? null },
      create: {
        clientUuid: uuid,
        userId: req.user!.id,
        amount: Number(amount),
        fromMonth,
        note: note ?? null,
        createdAt: createdAt ? new Date(createdAt) : undefined,
      },
    });

    res.status(201).json({ id: saving.id, uuid: saving.clientUuid });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sandiqqa saqlashda xato' });
  }
});

// DELETE /api/savings/:uuid — hozircha ilovada ishlatilmaydi, lekin tayyor
router.delete('/:uuid', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.saving.deleteMany({
      where: { userId: req.user!.id, clientUuid: req.params.uuid },
    });
    res.json({ message: "O'chirildi" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "O'chirishda xato" });
  }
});

export default router;
