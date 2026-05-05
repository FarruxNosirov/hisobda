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
