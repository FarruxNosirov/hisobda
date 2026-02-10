import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_STORAGE_KEY = '@hisobda/auth';

interface AuthState {
  isLoggedIn: boolean;
  phone: string;
}

interface AuthContextType {
  isLoggedIn: boolean;
  needsRegistration: boolean;
  phone: string;
  setPhone: (phone: string) => void;
  setNeedsRegistration: (value: boolean) => void;
  login: () => void;
  logout: () => void;
  completeRegistration: () => void;
  isLoadingAuth: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const loadAuthState = async (): Promise<AuthState> => {
  try {
    const raw = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as AuthState;
      return {
        isLoggedIn: Boolean(data?.isLoggedIn),
        phone: typeof data?.phone === 'string' ? data.phone : '',
      };
    }
  } catch {
    // ignore
  }
  return { isLoggedIn: false, phone: '' };
};

const saveAuthState = async (state: AuthState) => {
  try {
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
};

const clearAuthState = async () => {
  try {
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // ignore
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [needsRegistration, setNeedsRegistration] = useState(false);
  const [phone, setPhoneState] = useState('');
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    loadAuthState().then(({ isLoggedIn: saved, phone: savedPhone }) => {
      setIsLoggedIn(saved);
      setPhoneState(savedPhone);
      setIsLoadingAuth(false);
    });
  }, []);

  const setPhone = useCallback((value: string) => {
    setPhoneState(value);
  }, []);

  const login = useCallback(() => {
    setIsLoggedIn(true);
    setPhoneState(prev => {
      saveAuthState({ isLoggedIn: true, phone: prev });
      return prev;
    });
  }, []);

  const logout = useCallback(() => {
    setIsLoggedIn(false);
    setNeedsRegistration(false);
    setPhoneState('');
    clearAuthState();
  }, []);

  const completeRegistration = useCallback(() => {
    setNeedsRegistration(false);
    setIsLoggedIn(true);
    setPhoneState(prev => {
      saveAuthState({ isLoggedIn: true, phone: prev });
      return prev;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        needsRegistration,
        phone,
        setPhone,
        setNeedsRegistration,
        login,
        logout,
        completeRegistration,
        isLoadingAuth,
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
