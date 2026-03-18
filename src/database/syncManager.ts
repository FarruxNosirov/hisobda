import { getPendingItems, markSynced, markFailed, clearSyncedItems } from './syncQueueService';

export interface SyncConfig {
  baseUrl: string;
  getAuthToken: () => string | null;
}

let config: SyncConfig | null = null;

export function configureSyncManager(cfg: SyncConfig): void {
  config = cfg;
}

export function isSyncConfigured(): boolean {
  return config !== null;
}

export async function processQueue(): Promise<{ synced: number; failed: number }> {
  if (!config) {
    // Backend hali tayyor emas — itemlar pending qoladi
    return { synced: 0, failed: 0 };
  }

  const items = getPendingItems();
  let synced = 0;
  let failed = 0;

  for (const item of items) {
    try {
      const token = config.getAuthToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      let method = 'POST';
      let url = `${config.baseUrl}/${item.tableName}`;

      if (item.action === 'UPDATE') {
        method = 'PUT';
        url = `${config.baseUrl}/${item.tableName}/${item.recordUuid}`;
      } else if (item.action === 'DELETE') {
        method = 'DELETE';
        url = `${config.baseUrl}/${item.tableName}/${item.recordUuid}`;
      }

      const response = await fetch(url, {
        method,
        headers,
        body: item.action !== 'DELETE' ? item.payload : undefined,
      });

      if (response.ok) {
        markSynced(item.id);
        synced++;
      } else {
        markFailed(item.id);
        failed++;
      }
    } catch {
      markFailed(item.id);
      failed++;
    }
  }

  // Muvaffaqiyatli synced itemlarni tozalash
  clearSyncedItems();

  return { synced, failed };
}
