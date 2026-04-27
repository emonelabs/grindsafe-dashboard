import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthUser } from '../types/auth';
import { LoginResponse } from '../types/auth';
import { setAccessToken, clearAllAuthData } from '../services/api';
import { queryClient } from './queryClient';

interface AuthContextType {
  user: AuthUser | null;
  login: (response: LoginResponse) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SESSION_TIMEOUT = 60 * 60 * 1000;
const STORAGE_KEY = 'grindsafe_user_session';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedSession = localStorage.getItem(STORAGE_KEY);
    if (storedSession) {
      try {
        const parsedUser: AuthUser = JSON.parse(storedSession);
        const now = Date.now();
        const sessionAge = now - parsedUser.loginTime;

        if (sessionAge < SESSION_TIMEOUT) {
          setUser(parsedUser);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch (error) {
        console.error('Failed to parse stored session:', error);
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!user) return;

    const checkSession = () => {
      const now = Date.now();
      const sessionAge = now - user.loginTime;

      if (sessionAge >= SESSION_TIMEOUT) {
        logout();
        alert('Your session has expired. Please log in again.');
      }
    };

    const interval = setInterval(checkSession, 60000);

    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const updateActivity = () => {
      const updatedUser = { ...user, loginTime: Date.now() };
      setUser(updatedUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => {
      window.addEventListener(event, updateActivity);
    });

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, updateActivity);
      });
    };
  }, [user]);

  const login = async (response: LoginResponse) => {
    setAccessToken(response.access_token);

    const newUser: AuthUser = {
      id: response.user.id,
      email: response.user.email,
      username: response.user.username,
      role: 'admin',
      loginTime: Date.now(),
    };

    setUser(newUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    clearAllAuthData();
    queryClient.clear();
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
