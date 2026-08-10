import { getDb } from './db';
import { generateUUID } from '../utils/uuid';
import { enqueueSync } from './syncQueueService';

export interface User {
  id: number;
  uuid: string;
  firstName: string;
  familyName: string;
  createdAt: string;
}

export function createUser(firstName: string, familyName: string): User {
  const db = getDb();
  const createdAt = new Date().toISOString();
  const uuid = generateUUID();

  db.executeSync(
    'INSERT INTO users (firstName, familyName, createdAt, uuid) VALUES (?, ?, ?, ?)',
    [firstName, familyName, createdAt, uuid],
  );

  const result = db.executeSync('SELECT * FROM users ORDER BY id DESC LIMIT 1');
  const user = result.rows[0] as unknown as User;

  enqueueSync('users', user.id, uuid, 'CREATE', {
    uuid, firstName, familyName, createdAt,
  });

  return user;
}

export function getFirstUser(): User | null {
  try {
    const db = getDb();
    const result = db.executeSync('SELECT * FROM users LIMIT 1');
    if (result.rows && result.rows.length > 0) {
      return result.rows[0] as unknown as User;
    }
    return null;
  } catch (err) {
    console.warn('[Hisobda] getFirstUser xato:', err);
    return null;
  }
}

/**
 * Backend'da (auth/register yoki auth/login orqali) allaqachon mavjud
 * foydalanuvchini local SQLite'ga yozadi. Backend'ning o'z uuid'i ishlatiladi
 * va enqueueSync CHAQIRILMAYDI — chunki bu record backend'da allaqachon bor.
 */
export function createUserFromAuth(
  uuid: string,
  firstName: string,
  familyName: string | null,
): User {
  const db = getDb();
  const createdAt = new Date().toISOString();

  db.executeSync(
    'INSERT INTO users (firstName, familyName, createdAt, uuid) VALUES (?, ?, ?, ?)',
    [firstName, familyName ?? '', createdAt, uuid],
  );

  const result = db.executeSync('SELECT * FROM users ORDER BY id DESC LIMIT 1');
  return result.rows[0] as unknown as User;
}

/**
 * Local SQLite'dagi ism/familiyani yangilaydi.
 * enqueueSync CHAQIRILMAYDI — profil o'zgarishi backend'ga to'g'ridan-to'g'ri
 * (`apiUpdateProfile`) yuboriladi, navbat orqali emas.
 */
export function updateLocalUserName(
  id: number,
  firstName: string,
  familyName: string,
): void {
  try {
    const db = getDb();
    db.executeSync('UPDATE users SET firstName = ?, familyName = ? WHERE id = ?', [
      firstName,
      familyName,
      id,
    ]);
  } catch (err) {
    console.warn('[Hisobda] updateLocalUserName xato:', err);
  }
}

/**
 * Local SQLite'dagi barcha ma'lumotni (users, transactions, savings) tozalaydi.
 * enqueueSync CHAQIRILMAYDI — bu boshqa (yoki hech qanday) backend hisobiga
 * o'tishdan oldin eski qurilma ma'lumotini olib tashlash uchun ishlatiladi.
 */
export function wipeLocalData(): void {
  try {
    const db = getDb();
    db.executeSync('DELETE FROM savings');
    db.executeSync('DELETE FROM transactions');
    db.executeSync('DELETE FROM users');
  } catch (err) {
    console.warn('[Hisobda] wipeLocalData xato:', err);
  }
}

export function deleteAllUsers(): void {
  const db = getDb();

  const users = db.executeSync('SELECT id, uuid FROM users');
  for (const row of users.rows ?? []) {
    const u = row as any;
    enqueueSync('users', u.id, u.uuid ?? '', 'DELETE', {});
  }

  const transactions = db.executeSync('SELECT id, uuid FROM transactions');
  for (const row of transactions.rows ?? []) {
    const t = row as any;
    enqueueSync('transactions', t.id, t.uuid ?? '', 'DELETE', {});
  }

  db.executeSync('DELETE FROM users');
  db.executeSync('DELETE FROM transactions');
}
