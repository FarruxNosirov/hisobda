import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNetwork } from './NetworkContext';
import { processQueue, isSyncConfigured } from '../database/syncManager';
import { getPendingCount } from '../database/syncQueueService';

interface SyncContextType {
  pendingCount: number;
  isSyncing: boolean;
  lastSyncAt: string | null;
  triggerSync: () => Promise<void>;
  refreshPendingCount: () => void;
}

const SyncContext = createContext<SyncContextType>({
  pendingCount: 0,
  isSyncing: false,
  lastSyncAt: null,
  triggerSync: async () => {},
  refreshPendingCount: () => {},
});

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const { isConnected } = useNetwork();
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const wasConnected = useRef(false);

  const refreshPendingCount = useCallback(() => {
    setPendingCount(getPendingCount());
  }, []);

  const triggerSync = useCallback(async () => {
    if (isSyncing || !isSyncConfigured()) {
      return;
    }
    setIsSyncing(true);
    try {
      const result = await processQueue();
      if (result.synced > 0) {
        setLastSyncAt(new Date().toISOString());
      }
    } finally {
      setIsSyncing(false);
      refreshPendingCount();
    }
  }, [isSyncing, refreshPendingCount]);

  // Internet qaytganda avtomatik sync
  useEffect(() => {
    if (isConnected && !wasConnected.current) {
      triggerSync();
    }
    wasConnected.current = isConnected;
  }, [isConnected, triggerSync]);

  // Pending count ni yangilash
  useEffect(() => {
    refreshPendingCount();
    const interval = setInterval(refreshPendingCount, 30000);
    return () => clearInterval(interval);
  }, [refreshPendingCount]);

  return (
    <SyncContext.Provider value={{ pendingCount, isSyncing, lastSyncAt, triggerSync, refreshPendingCount }}>
      {children}
    </SyncContext.Provider>
  );
}

export function useSync() {
  return useContext(SyncContext);
}
