import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import {
  getFirstUser,
  createUserFromAuth,
  updateLocalUserName,
  wipeLocalData,
  User,
} from '../database/userService';
import { insertTransactionFromServer } from '../database/transactionService';
import { insertSavingFromServer } from '../database/savingsService';
import {
  apiRegister,
  apiLogin,
  apiUpdateProfile,
  apiChangePhone,
  apiChangePassword,
  apiGetTransactions,
  apiGetSavings,
  saveToken,
  removeToken,
  loadTokenFromStorage,
  getCachedToken,
  BASE_URL,
} from '../services/api';
import { configureSyncManager } from '../database/syncManager';

interface AuthContextType {
  isLoggedIn: boolean;
  isLoadingAuth: boolean;
  user: User | null;
  authError: string | null;
  isSubmitting: boolean;
  register: (
    firstName: string,
    familyName: string,
    phone: string,
    password: string,
  ) => Promise<void>;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (firstName: string, familyName: string) => Promise<void>;
  /** Yangilangan raqamni qaytaradi */
  changePhone: (phone: string, currentPassword: string) => Promise<string | null>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function setupSync() {
  configureSyncManager({
    baseUrl: `${BASE_URL}/api`,
    getAuthToken: getCachedToken,
  });
}

/** Backend'dagi to'liq tarixni local SQLite'ga tortib oladi (yangi qurilma) */
async function pullFullHistory(localUserId: number): Promise<void> {
  try {
    const [transactions, savings] = await Promise.all([
      apiGetTransactions(),
      apiGetSavings(),
    ]);
    for (const t of transactions) {
      insertTransactionFromServer(localUserId, t);
    }
    for (const s of savings) {
      insertSavingFromServer(localUserId, s);
    }
  } catch (err) {
    console.warn('[Hisobda] pullFullHistory xato:', err);
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const token = await loadTokenFromStorage();
        const existingUser = getFirstUser();
        if (token && existingUser) {
          setUser(existingUser);
          setIsLoggedIn(true);
          setupSync();
        }
      } catch (err) {
        console.warn('[Hisobda] Auth tekshirishda xato:', err);
      } finally {
        setIsLoadingAuth(false);
      }
    })();
  }, []);

  const register = useCallback(
    async (firstName: string, familyName: string, phone: string, password: string) => {
      setAuthError(null);
      setIsSubmitting(true);
      try {
        const { token, user: backendUser } = await apiRegister(
          phone,
          password,
          firstName,
          familyName,
        );
        await saveToken(token);

        // Eski qurilma ma'lumoti bo'lsa (boshqa hisobdan) tozalab, yangisini yozamiz
        wipeLocalData();
        const localUser = createUserFromAuth(
          backendUser.id,
          backendUser.firstName,
          backendUser.familyName,
        );

        setupSync();
        setUser(localUser);
        setIsLoggedIn(true);
      } catch (err: any) {
        setAuthError(err?.message || "Ro'yxatdan o'tishda xato yuz berdi");
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const login = useCallback(async (phone: string, password: string) => {
    setAuthError(null);
    setIsSubmitting(true);
    try {
      const { token, user: backendUser } = await apiLogin(phone, password);
      await saveToken(token);

      let localUser = getFirstUser();

      // Local ma'lumot yo'q YOKI boshqa hisobga tegishli bo'lsa — qayta tuzamiz
      if (!localUser || localUser.uuid !== backendUser.id) {
        wipeLocalData();
        localUser = createUserFromAuth(
          backendUser.id,
          backendUser.firstName,
          backendUser.familyName,
        );
        await pullFullHistory(localUser.id);
      }

      setupSync();
      setUser(localUser);
      setIsLoggedIn(true);
    } catch (err: any) {
      setAuthError(err?.message || 'Kirishda xato yuz berdi');
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateProfile = useCallback(
    async (firstName: string, familyName: string) => {
      const updated = await apiUpdateProfile(firstName, familyName);
      setUser(prev => {
        if (!prev) return prev;
        updateLocalUserName(prev.id, updated.firstName, updated.familyName ?? '');
        return { ...prev, firstName: updated.firstName, familyName: updated.familyName ?? '' };
      });
    },
    [],
  );

  const changePhone = useCallback(
    async (phone: string, currentPassword: string) => {
      const updated = await apiChangePhone(phone, currentPassword);
      return updated.phone;
    },
    [],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      await apiChangePassword(currentPassword, newPassword);
    },
    [],
  );

  // Faqat token va memory state tozalanadi — SQLite dagi ma'lumotlar saqlanadi
  // (boshqa hisobga kirilsa, login() mos kelmagan ma'lumotni avtomatik tozalaydi)
  const logout = useCallback(() => {
    removeToken();
    setUser(null);
    setIsLoggedIn(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        isLoadingAuth,
        user,
        authError,
        isSubmitting,
        register,
        login,
        logout,
        updateProfile,
        changePhone,
        changePassword,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
