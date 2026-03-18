import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import { getFirstUser, createUser, User } from '../database/userService';

interface AuthContextType {
  isLoggedIn: boolean;
  isLoadingAuth: boolean;
  user: User | null;
  register: (firstName: string, familyName: string) => void;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const existingUser = getFirstUser();
      if (existingUser) {
        setUser(existingUser);
        setIsLoggedIn(true);
      }
    } catch (err) {
      console.warn('[Hisobda] SQLite tekshirishda xato:', err);
    } finally {
      setIsLoadingAuth(false);
    }
  }, []);

  const register = useCallback((firstName: string, familyName: string) => {
    const newUser = createUser(firstName, familyName);
    setUser(newUser);
    setIsLoggedIn(true);
  }, []);

  // Mavjud userni SQLite dan yuklaydi
  const login = useCallback(() => {
    const existingUser = getFirstUser();
    if (existingUser) {
      setUser(existingUser);
      setIsLoggedIn(true);
    }
  }, []);

  // Faqat memory state tozalaydi — SQLite dagi ma'lumotlar saqlanadi
  const logout = useCallback(() => {
    setUser(null);
    setIsLoggedIn(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        isLoadingAuth,
        user,
        register,
        login,
        logout,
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
