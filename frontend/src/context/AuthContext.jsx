import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth';
import { clearToken, getToken, setToken } from '../api/client';

// Контекст авторизации: user, token, login, register, logout, isAuthenticated
const AuthContext = createContext(null);

const USER_KEY = 'taskflow_user';

/** Читает сохранённого пользователя из localStorage */
function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  // Начальное состояние восстанавливаем из localStorage (автологин при перезагрузке)
  const [token, setTokenState] = useState(() => getToken());
  const [user, setUser] = useState(() => readStoredUser());

  const persistSession = useCallback((newToken, newUser) => {
    setToken(newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setTokenState(newToken);
    setUser(newUser);
  }, []);

  /** Вход по email/паролю; бросает ошибку с axios Error, если не удалось */
  const login = useCallback(
    async ({ email, password }) => {
      const data = await authApi.login({ email, password });
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  /** Регистрация нового пользователя с автоматическим входом */
  const register = useCallback(
    async ({ email, password }) => {
      const data = await authApi.register({ email, password });
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  /** Выход: очищаем токен и пользователя */
  const logout = useCallback(() => {
    clearToken();
    localStorage.removeItem(USER_KEY);
    setTokenState(null);
    setUser(null);
  }, []);

  // Синхронизация между вкладками: если в другой вкладке вышли из системы —
  // убираем сессию и здесь
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === 'taskflow_token' && !event.newValue) {
        setTokenState(null);
        setUser(null);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      login,
      register,
      logout,
      isAuthenticated: Boolean(token),
    }),
    [user, token, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Хук доступа к контексту авторизации */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth должен вызываться внутри <AuthProvider>');
  }
  return ctx;
}
