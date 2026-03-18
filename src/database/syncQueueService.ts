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
  const db = getDb();
  db.executeSync(
    `INSERT INTO sync_queue (tableName, recordId, recordUuid, action, payload, status, retryCount, createdAt)
     VALUES (?, ?, ?, ?, ?, 'pending', 0, ?)`,
    [tableName, recordId, recordUuid, action, JSON.stringify(payload), new Date().toISOString()],
  );
}

export function getPendingItems(): SyncQueueItem[] {
  const db = getDb();
  const result = db.executeSync(
    "SELECT * FROM sync_queue WHERE status = 'pending' ORDER BY createdAt ASC",
  );
  return (result.rows ?? []) as unknown as SyncQueueItem[];
}

export function markSynced(id: number): void {
  const db = getDb();
  db.executeSync(
    "UPDATE sync_queue SET status = 'synced', syncedAt = ? WHERE id = ?",
    [new Date().toISOString(), id],
  );
}

export function markFailed(id: number): void {
  const db = getDb();
  db.executeSync(
    "UPDATE sync_queue SET retryCount = retryCount + 1, status = CASE WHEN retryCount >= 2 THEN 'failed' ELSE 'pending' END WHERE id = ?",
    [id],
  );
}

export function getPendingCount(): number {
  const db = getDb();
  const result = db.executeSync(
    "SELECT COUNT(*) as count FROM sync_queue WHERE status = 'pending'",
  );
  return (result.rows?.[0] as any)?.count ?? 0;
}

export function clearSyncedItems(): void {
  const db = getDb();
  db.executeSync("DELETE FROM sync_queue WHERE status = 'synced'");
}
