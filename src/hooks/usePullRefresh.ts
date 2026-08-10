import { useCallback, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSync } from '../context/SyncContext';
import { fullSync } from '../services/syncService';

/**
 * "Yuqoridan pastga tortib yangilash" uchun.
 *
 * Foydalanuvchi Telegram botda ham yozuv qo'shishi/o'chirishi mumkin,
 * shuning uchun yangilash faqat localdan qayta o'qish emas: avval
 * serverdan tortib olinadi, keyin ekran qayta yuklanadi.
 *
 * Oflaynda ham xavfsiz — server javob bermasa localdagi ma'lumot
 * ko'rsatilaveradi.
 *
 * @param reload ekranning o'z localdan yuklash funksiyasi
 */
export function usePullRefresh(reload: () => void) {
  const { user } = useAuth();
  const { refreshPendingCount } = useSync();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      if (user) {
        await fullSync(user.id);
      }
    } catch (err) {
      console.warn('[Hisobda] Yangilashda xato:', err);
    } finally {
      reload();
      refreshPendingCount();
      setRefreshing(false);
    }
  }, [user, reload, refreshPendingCount]);

  return { refreshing, onRefresh };
}
