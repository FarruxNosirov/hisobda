import { getDb } from './db';
import { generateUUID } from '../utils/uuid';
import { enqueueSync } from './syncQueueService';

export interface Savings {
  id: number;
  uuid: string;
  userId: number;
  amount: number;
  fromMonth: string;
  note: string;
  createdAt: string;
}

export function addToSavings(
  userId: number,
  amount: number,
  fromMonth: string,
  note = '',
): void {
  const db = getDb();
  const uuid = generateUUID();
  const createdAt = new Date().toISOString();

  db.executeSync(
    'INSERT INTO savings (uuid, userId, amount, fromMonth, note, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    [uuid, userId, amount, fromMonth, note, createdAt],
  );

  const result = db.executeSync('SELECT last_insert_rowid() as id');
  const recordId = (result.rows?.[0] as any)?.id ?? 0;

  enqueueSync('savings', recordId, uuid, 'CREATE', {
    uuid, userId, amount, fromMonth, note, createdAt,
  });
}

export function getSavingsThisMonth(userId: number): number {
  const db = getDb();
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const result = db.executeSync(
    'SELECT COALESCE(SUM(amount), 0) as total FROM savings WHERE userId = ? AND fromMonth = ?',
    [userId, month],
  );
  return (result.rows?.[0] as any)?.total ?? 0;
}

export function getTotalSavings(userId: number): number {
  const db = getDb();
  const result = db.executeSync(
    'SELECT COALESCE(SUM(amount), 0) as total FROM savings WHERE userId = ?',
    [userId],
  );
  return (result.rows?.[0] as any)?.total ?? 0;
}

export function getSavingsHistory(userId: number): Savings[] {
  const db = getDb();
  const result = db.executeSync(
    'SELECT * FROM savings WHERE userId = ? ORDER BY createdAt DESC',
    [userId],
  );
  return (result.rows ?? []) as unknown as Savings[];
}

export function hasTransferForMonth(userId: number, fromMonth: string): boolean {
  const db = getDb();
  const result = db.executeSync(
    'SELECT COUNT(*) as count FROM savings WHERE userId = ? AND fromMonth = ?',
    [userId, fromMonth],
  );
  return ((result.rows?.[0] as any)?.count ?? 0) > 0;
}

/**
 * Oldingi oy qoldig'ini hisoblaydi (transfer qilinmagan bo'lsa).
 */
export function getPreviousMonthBalance(userId: number): { prevMonth: string; balance: number } | null {
  const now = new Date();
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

  if (hasTransferForMonth(userId, prevMonth)) {
    return null;
  }

  const prevStart = new Date(prevDate.getFullYear(), prevDate.getMonth(), 1).toISOString();
  const prevEnd = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const db = getDb();

  const incomeResult = db.executeSync(
    "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE userId = ? AND type = 'income' AND createdAt >= ? AND createdAt < ?",
    [userId, prevStart, prevEnd],
  );
  const totalIncome = (incomeResult.rows?.[0] as any)?.total ?? 0;

  const expenseResult = db.executeSync(
    "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE userId = ? AND type = 'expense' AND createdAt >= ? AND createdAt < ?",
    [userId, prevStart, prevEnd],
  );
  const totalExpense = (expenseResult.rows?.[0] as any)?.total ?? 0;

  const balance = totalIncome - totalExpense;
  if (balance <= 0) {
    return null;
  }

  return { prevMonth, balance };
}

/**
 * Sandiq transfer holati:
 * - 'none': hali vaqti kelmagan yoki allaqachon transfer qilingan
 * - 'ask': 8-9 sana — foydalanuvchidan so'rash kerak
 * - 'auto': 10+ sana — avtomatik o'tkazish kerak
 */
export type TransferStatus = 'none' | 'ask' | 'auto';

export function getSavingsTransferStatus(userId: number): { status: TransferStatus; prevMonth: string; balance: number } {
  const day = new Date().getDate();
  const result = getPreviousMonthBalance(userId);

  if (!result) {
    return { status: 'none', prevMonth: '', balance: 0 };
  }

  if (day >= 10) {
    return { status: 'auto', ...result };
  }

  if (day >= 8) {
    return { status: 'ask', ...result };
  }

  return { status: 'none', ...result };
}

/**
 * Avtomatik transfer: 10-sanada oldingi oy qoldig'ini sandiqqa o'tkazadi.
 * 8-9 sanada foydalanuvchiga so'raydi (UI tomonidan boshqariladi).
 */
export function autoTransferToSavings(userId: number): { transferred: boolean; amount: number } {
  const { status, prevMonth, balance } = getSavingsTransferStatus(userId);

  if (status === 'auto') {
    addToSavings(userId, balance, prevMonth, `${prevMonth} oy qoldig'i (avtomatik)`);
    return { transferred: true, amount: balance };
  }

  return { transferred: false, amount: 0 };
}

/**
 * Foydalanuvchi 8-9 sanada o'zi "Ha" desa — transfer qiladi.
 */
export function confirmTransferToSavings(userId: number): { transferred: boolean; amount: number } {
  const result = getPreviousMonthBalance(userId);
  if (!result) {
    return { transferred: false, amount: 0 };
  }
  addToSavings(userId, result.balance, result.prevMonth, `${result.prevMonth} oy qoldig'i`);
  return { transferred: true, amount: result.balance };
}

/**
 * Manual transfer: foydalanuvchi o'zi summa belgilaydi.
 */
export function manualTransferToSavings(userId: number, amount: number): void {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  addToSavings(userId, amount, currentMonth, "Manual o'tkazma");
}
