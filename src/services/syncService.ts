import { getDb } from '../database/db';
import { processQueue } from '../database/syncManager';
import { getPendingUuids } from '../database/syncQueueService';
import { insertTransactionFromServer } from '../database/transactionService';
import { insertSavingFromServer } from '../database/savingsService';
import {
  apiGetTransactions,
  apiGetSavings,
  getCachedToken,
  type ApiTransaction,
  type ApiSaving,
} from './api';

/**
 * Serverdagi holatni local SQLite'ga moslashtiradi.
 *
 * Foydalanuvchi Telegram botda ham ishlashi mumkin, shuning uchun server
 * qo'shilgan **va o'chirilgan** yozuvlarni ham aks ettirishi kerak:
 *  - serverda bor, localda yo'q  → qo'shiladi
 *  - localda bor, serverda yo'q  → o'chiriladi
 *
 * Muhim istisno: hali yuborilmagan (`sync_queue`da turgan) yozuvlar
 * serverda bo'lmasligi tabiiy — ular hech qachon o'chirilmaydi, aks holda
 * oflayn kiritilgan ma'lumot yo'qoladi.
 */
function reconcile(
  table: 'transactions' | 'savings',
  userId: number,
  serverUuids: Set<string>,
): number {
  const db = getDb();
  const pending = getPendingUuids(table);

  const localRows = (db.executeSync(
    `SELECT id, uuid FROM ${table} WHERE userId = ?`,
    [userId],
  ).rows ?? []) as any[];

  let removed = 0;
  for (const row of localRows) {
    const uuid = row.uuid as string;
    if (!uuid) continue; // uuid'siz eski yozuvlarga tegmaymiz
    if (serverUuids.has(uuid) || pending.has(uuid)) continue;

    db.executeSync(`DELETE FROM ${table} WHERE id = ?`, [row.id]);
    removed++;
  }
  return removed;
}

export interface SyncResult {
  pushed: number;
  pulled: number;
  removed: number;
}

/**
 * To'liq sinxronlash: avval localdagi navbatni serverga yuboradi,
 * keyin serverdagi holatni localga tortadi.
 *
 * Tarmoq yo'q yoki login qilinmagan bo'lsa jimgina qaytadi — chaqiruvchi
 * baribir localdagi ma'lumotni ko'rsatishda davom etadi.
 */
export async function fullSync(userId: number): Promise<SyncResult> {
  const empty: SyncResult = { pushed: 0, pulled: 0, removed: 0 };

  if (!getCachedToken()) return empty;

  // 1. Local → server
  const push = await processQueue();

  // 2. Server → local
  let transactions: ApiTransaction[];
  let savings: ApiSaving[];
  try {
    [transactions, savings] = await Promise.all([
      apiGetTransactions(),
      apiGetSavings(),
    ]);
  } catch (err) {
    // Oflayn yoki server javob bermadi — localdagi ma'lumot o'z holicha qoladi
    console.warn('[Hisobda] fullSync: serverdan olishda xato:', err);
    return { ...empty, pushed: push.synced };
  }

  let pulled = 0;
  for (const t of transactions) {
    if (insertTransactionFromServer(userId, t)) pulled++;
  }
  for (const s of savings) {
    if (insertSavingFromServer(userId, s)) pulled++;
  }

  const removed =
    reconcile('transactions', userId, new Set(transactions.map((t) => t.uuid))) +
    reconcile('savings', userId, new Set(savings.map((s) => s.uuid)));

  return { pushed: push.synced, pulled, removed };
}
