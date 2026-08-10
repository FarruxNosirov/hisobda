import { getDb } from './db';
import { generateUUID } from '../utils/uuid';
import { enqueueSync } from './syncQueueService';

export interface Transaction {
  id: number;
  uuid: string;
  userId: number;
  type: string;
  categoryId: string;
  categoryName: string;
  amount: number;
  note: string;
  date: string;
  createdAt: string;
}

export interface NewTransaction {
  userId: number;
  categoryId: string;
  categoryName: string;
  amount: number;
  note?: string;
}

export function addTransaction(t: NewTransaction): void {
  const db = getDb();
  const now = new Date().toISOString();
  const uuid = generateUUID();
  const note = t.note?.trim() || '';

  db.executeSync(
    `INSERT INTO transactions (userId, type, categoryId, categoryName, amount, note, date, createdAt, uuid)
     VALUES (?, 'expense', ?, ?, ?, ?, ?, ?, ?)`,
    [t.userId, t.categoryId, t.categoryName, t.amount, note, now, now, uuid],
  );

  const result = db.executeSync('SELECT last_insert_rowid() as id');
  const recordId = (result.rows?.[0] as any)?.id ?? 0;

  enqueueSync('transactions', recordId, uuid, 'CREATE', {
    uuid,
    userId: t.userId,
    type: 'expense',
    categoryId: t.categoryId,
    categoryName: t.categoryName,
    amount: t.amount,
    note,
    date: now,
    createdAt: now,
  });
}

export function addIncome(t: NewTransaction): void {
  const db = getDb();
  const now = new Date().toISOString();
  const uuid = generateUUID();
  const note = t.note?.trim() || '';

  db.executeSync(
    `INSERT INTO transactions (userId, type, categoryId, categoryName, amount, note, date, createdAt, uuid)
     VALUES (?, 'income', ?, ?, ?, ?, ?, ?, ?)`,
    [t.userId, t.categoryId, t.categoryName, t.amount, note, now, now, uuid],
  );

  const result = db.executeSync('SELECT last_insert_rowid() as id');
  const recordId = (result.rows?.[0] as any)?.id ?? 0;

  enqueueSync('transactions', recordId, uuid, 'CREATE', {
    uuid,
    userId: t.userId,
    type: 'income',
    categoryId: t.categoryId,
    categoryName: t.categoryName,
    amount: t.amount,
    note,
    date: now,
    createdAt: now,
  });
}

export function getIncomeByPeriod(
  userId: number,
  startDate: string,
  endDate: string,
): Transaction[] {
  try {
    const db = getDb();
    const result = db.executeSync(
      `SELECT * FROM transactions WHERE userId = ? AND type = 'income' AND createdAt >= ? AND createdAt < ? ORDER BY createdAt DESC`,
      [userId, startDate, endDate],
    );
    return (result.rows ?? []) as unknown as Transaction[];
  } catch (err) {
    console.warn('[Hisobda] getIncomeByPeriod xato:', err);
    return [];
  }
}

export function getExpensesByPeriod(
  userId: number,
  startDate: string,
  endDate: string,
): Transaction[] {
  try {
    const db = getDb();
    const result = db.executeSync(
      `SELECT * FROM transactions WHERE userId = ? AND type = 'expense' AND createdAt >= ? AND createdAt < ? ORDER BY createdAt DESC`,
      [userId, startDate, endDate],
    );
    return (result.rows ?? []) as unknown as Transaction[];
  } catch (err) {
    console.warn('[Hisobda] getExpensesByPeriod xato:', err);
    return [];
  }
}

export function getTransactions(userId: number, limit = 50): Transaction[] {
  try {
    const db = getDb();
    const result = db.executeSync(
      'SELECT * FROM transactions WHERE userId = ? ORDER BY createdAt DESC LIMIT ?',
      [userId, limit],
    );
    return (result.rows ?? []) as unknown as Transaction[];
  } catch (err) {
    console.warn('[Hisobda] getTransactions xato:', err);
    return [];
  }
}

export function getTransactionsByPeriod(
  userId: number,
  startDate: string,
  endDate: string,
): Transaction[] {
  try {
    const db = getDb();
    const result = db.executeSync(
      `SELECT * FROM transactions WHERE userId = ? AND createdAt >= ? AND createdAt < ? ORDER BY createdAt DESC`,
      [userId, startDate, endDate],
    );
    return (result.rows ?? []) as unknown as Transaction[];
  } catch (err) {
    console.warn('[Hisobda] getTransactionsByPeriod xato:', err);
    return [];
  }
}

export interface ServerTransaction {
  uuid: string;
  type: string;
  categoryId: string;
  categoryName: string;
  amount: number;
  note: string;
  date: string;
  createdAt: string;
}

/**
 * Backend'dan tortib olingan tranzaksiyani local SQLite'ga yozadi.
 * enqueueSync CHAQIRILMAYDI (record backend'da allaqachon bor).
 *
 * @returns yangi yozuv qo'shilgan bo'lsa `true`, allaqachon mavjud bo'lsa `false`
 */
export function insertTransactionFromServer(
  userId: number,
  t: ServerTransaction,
): boolean {
  try {
    const db = getDb();
    const existing = db.executeSync('SELECT id FROM transactions WHERE uuid = ?', [t.uuid]);
    if (existing.rows && existing.rows.length > 0) return false;

    db.executeSync(
      `INSERT INTO transactions (userId, type, categoryId, categoryName, amount, note, date, createdAt, uuid)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, t.type, t.categoryId, t.categoryName, t.amount, t.note ?? '', t.date, t.createdAt, t.uuid],
    );
    return true;
  } catch (err) {
    console.warn('[Hisobda] insertTransactionFromServer xato:', err);
    return false;
  }
}

export function deleteTransaction(id: number): void {
  const db = getDb();
  const result = db.executeSync('SELECT uuid FROM transactions WHERE id = ?', [id]);
  const uuid = (result.rows?.[0] as any)?.uuid ?? '';
  enqueueSync('transactions', id, uuid, 'DELETE', {});
  db.executeSync('DELETE FROM transactions WHERE id = ?', [id]);
}
