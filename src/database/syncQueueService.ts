import { getDb } from './db';

export type SyncAction = 'CREATE' | 'UPDATE' | 'DELETE';
export type SyncStatus = 'pending' | 'synced' | 'failed';

export interface SyncQueueItem {
  id: number;
  tableName: string;
  recordId: number;
  recordUuid: string;
  action: SyncAction;
  payload: string;
  status: SyncStatus;
  retryCount: number;
  createdAt: string;
  syncedAt: string | null;
}

export function enqueueSync(
  tableName: string,
  recordId: number,
  recordUuid: string,
  action: SyncAction,
  payload: Record<string, any>,
): void {
  try {
    const db = getDb();
    db.executeSync(
      `INSERT INTO sync_queue (tableName, recordId, recordUuid, action, payload, status, retryCount, createdAt)
       VALUES (?, ?, ?, ?, ?, 'pending', 0, ?)`,
      [tableName, recordId, recordUuid, action, JSON.stringify(payload), new Date().toISOString()],
    );
  } catch (err) {
    console.warn('[Hisobda] enqueueSync xato:', err);
  }
}

export function getPendingItems(): SyncQueueItem[] {
  try {
    const db = getDb();
    const result = db.executeSync(
      "SELECT * FROM sync_queue WHERE status = 'pending' ORDER BY createdAt ASC",
    );
    return (result.rows ?? []) as unknown as SyncQueueItem[];
  } catch (err) {
    console.warn('[Hisobda] getPendingItems xato:', err);
    return [];
  }
}

export function markSynced(id: number): void {
  try {
    const db = getDb();
    db.executeSync(
      "UPDATE sync_queue SET status = 'synced', syncedAt = ? WHERE id = ?",
      [new Date().toISOString(), id],
    );
  } catch (err) {
    console.warn('[Hisobda] markSynced xato:', err);
  }
}

export function markFailed(id: number): void {
  try {
    const db = getDb();
    db.executeSync(
      "UPDATE sync_queue SET retryCount = retryCount + 1, status = CASE WHEN retryCount >= 2 THEN 'failed' ELSE 'pending' END WHERE id = ?",
      [id],
    );
  } catch (err) {
    console.warn('[Hisobda] markFailed xato:', err);
  }
}

/**
 * Hali serverga yuborilmagan yozuvlarning uuid'lari.
 * Pull-sync paytida bularni o'chirib yubormaslik uchun kerak — ular
 * serverda hali yo'q, lekin yo'qolishi mumkin emas.
 */
export function getPendingUuids(tableName: string): Set<string> {
  try {
    const db = getDb();
    const result = db.executeSync(
      "SELECT recordUuid FROM sync_queue WHERE tableName = ? AND status != 'synced'",
      [tableName],
    );
    return new Set(
      ((result.rows ?? []) as any[]).map((r) => r.recordUuid).filter(Boolean),
    );
  } catch (err) {
    console.warn('[Hisobda] getPendingUuids xato:', err);
    // Xato bo'lsa hech narsani o'chirmaslik xavfsizroq
    return new Set();
  }
}

export function getPendingCount(): number {
  try {
    const db = getDb();
    const result = db.executeSync(
      "SELECT COUNT(*) as count FROM sync_queue WHERE status = 'pending'",
    );
    return (result.rows?.[0] as any)?.count ?? 0;
  } catch (err) {
    console.warn('[Hisobda] getPendingCount xato:', err);
    return 0;
  }
}

export function clearSyncedItems(): void {
  try {
    const db = getDb();
    db.executeSync("DELETE FROM sync_queue WHERE status = 'synced'");
  } catch (err) {
    console.warn('[Hisobda] clearSyncedItems xato:', err);
  }
}
