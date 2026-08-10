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

export interface ServerSaving {
  uuid: string;
  amount: number;
  fromMonth: string;
  note: string;
  createdAt: string;
}

/**
 * Backend'dan tortib olingan sandiq yozuvini local SQLite'ga yozadi.
 * enqueueSync CHAQIRILMAYDI (record backend'da allaqachon bor).
 *
 * @returns yangi yozuv qo'shilgan bo'lsa `true`, allaqachon mavjud bo'lsa `false`
 */
export function insertSavingFromServer(userId: number, s: ServerSaving): boolean {
  try {
    const db = getDb();
    const existing = db.executeSync('SELECT id FROM savings WHERE uuid = ?', [s.uuid]);
    if (existing.rows && existing.rows.length > 0) return false;

    db.executeSync(
      'INSERT INTO savings (uuid, userId, amount, fromMonth, note, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
      [s.uuid, userId, s.amount, s.fromMonth, s.note ?? '', s.createdAt],
    );
    return true;
  } catch (err) {
    console.warn('[Hisobda] insertSavingFromServer xato:', err);
    return false;
  }
}

export function getSavingsThisMonth(userId: number): number {
  try {
    const db = getDb();
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const result = db.executeSync(
      'SELECT COALESCE(SUM(amount), 0) as total FROM savings WHERE userId = ? AND fromMonth = ?',
      [userId, month],
    );
    return (result.rows?.[0] as any)?.total ?? 0;
  } catch (err) {
    console.warn('[Hisobda] getSavingsThisMonth xato:', err);
    return 0;
  }
}

export function getTotalSavings(userId: number): number {
  try {
    const db = getDb();
    const result = db.executeSync(
      'SELECT COALESCE(SUM(amount), 0) as total FROM savings WHERE userId = ?',
      [userId],
    );
    return (result.rows?.[0] as any)?.total ?? 0;
  } catch (err) {
    console.warn('[Hisobda] getTotalSavings xato:', err);
    return 0;
  }
}

export function getSavingsHistory(userId: number): Savings[] {
  try {
    const db = getDb();
    const result = db.executeSync(
      'SELECT * FROM savings WHERE userId = ? ORDER BY createdAt DESC',
      [userId],
    );
    return (result.rows ?? []) as unknown as Savings[];
  } catch (err) {
    console.warn('[Hisobda] getSavingsHistory xato:', err);
    return [];
  }
}

export function hasTransferForMonth(userId: number, fromMonth: string): boolean {
  try {
    const db = getDb();
    const result = db.executeSync(
      'SELECT COUNT(*) as count FROM savings WHERE userId = ? AND fromMonth = ?',
      [userId, fromMonth],
    );
    return ((result.rows?.[0] as any)?.count ?? 0) > 0;
  } catch (err) {
    console.warn('[Hisobda] hasTransferForMonth xato:', err);
    return false;
  }
}

export function getPreviousMonthBalance(userId: number): { prevMonth: string; balance: number } | null {
  try {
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
  } catch (err) {
    console.warn('[Hisobda] getPreviousMonthBalance xato:', err);
    return null;
  }
}

export type TransferStatus = 'none' | 'ask' | 'auto';

export function getSavingsTransferStatus(userId: number): { status: TransferStatus; prevMonth: string; balance: number } {
  try {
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
  } catch (err) {
    console.warn('[Hisobda] getSavingsTransferStatus xato:', err);
    return { status: 'none', prevMonth: '', balance: 0 };
  }
}

export function autoTransferToSavings(userId: number): { transferred: boolean; amount: number } {
  try {
    const { status, prevMonth, balance } = getSavingsTransferStatus(userId);

    if (status === 'auto') {
      addToSavings(userId, balance, prevMonth, `${prevMonth} oy qoldig'i (avtomatik)`);
      return { transferred: true, amount: balance };
    }

    return { transferred: false, amount: 0 };
  } catch (err) {
    console.warn('[Hisobda] autoTransferToSavings xato:', err);
    return { transferred: false, amount: 0 };
  }
}

export function confirmTransferToSavings(userId: number): { transferred: boolean; amount: number } {
  try {
    const result = getPreviousMonthBalance(userId);
    if (!result) {
      return { transferred: false, amount: 0 };
    }
    addToSavings(userId, result.balance, result.prevMonth, `${result.prevMonth} oy qoldig'i`);
    return { transferred: true, amount: result.balance };
  } catch (err) {
    console.warn('[Hisobda] confirmTransferToSavings xato:', err);
    return { transferred: false, amount: 0 };
  }
}

export function manualTransferToSavings(userId: number, amount: number): void {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  addToSavings(userId, amount, currentMonth, "Manual o'tkazma");
}
