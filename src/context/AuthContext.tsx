import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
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
  setConfirmationResult: (result: FirebaseAuthTypes.ConfirmationResult | null) => void;
  confirmCode: (code: string) => Promise<void>;
  login: () => void;
  logout: () => void;
  completeRegistration: () => void;
  isLoadingAuth: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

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
  const confirmationResultRef = useRef<FirebaseAuthTypes.ConfirmationResult | null>(null);

  useEffect(() => {
    const unsub = auth().onAuthStateChanged(async user => {
      setIsLoggedIn(!!user);
      setPhoneState(user?.phoneNumber ?? '');
      if (user?.phoneNumber) {
        saveAuthState({ isLoggedIn: true, phone: user.phoneNumber });
        // Firestore'da profil bor-yo'qligini tekshirish
        if (user.uid) {
          try {
            const userDoc = await firestore().collection('users').doc(user.uid).get();
            setNeedsRegistration(!userDoc.exists);
          } catch (err) {
            console.warn('[Hisobda] Profil tekshirishda xato:', err);
            setNeedsRegistration(true);
          }
        }
      } else {
        clearAuthState();
        setNeedsRegistration(false);
      }
      setIsLoadingAuth(false);
    });
    return () => unsub();
  }, []);

  const setPhone = useCallback((value: string) => {
    setPhoneState(value);
  }, []);

  const setConfirmationResult = useCallback(
    (result: FirebaseAuthTypes.ConfirmationResult | null) => {
      confirmationResultRef.current = result;
    },
    [],
  );

  const confirmCode = useCallback(async (code: string) => {
    const result = confirmationResultRef.current;
    if (!result) {
      throw new Error('Kod yuborilmagan. Iltimos, avval "Kod yuborish"ni bosing.');
    }
    await result.confirm(code);
    confirmationResultRef.current = null;
  }, []);

  const login = useCallback(() => {
    setIsLoggedIn(true);
    setPhoneState(prev => {
      saveAuthState({ isLoggedIn: true, phone: prev });
      return prev;
    });
  }, []);

  const logout = useCallback(async () => {
    try {
      await auth().signOut();
    } catch {
      // ignore
    }
    setIsLoggedIn(false);
    setNeedsRegistration(false);
    setPhoneState('');
    confirmationResultRef.current = null;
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
        setConfirmationResult,
        confirmCode,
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
