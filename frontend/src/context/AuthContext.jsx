import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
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
  const [token, setTokenState] = useState(() => getToken());
  const [user, setUser] = useState(() => readStoredUser());

  const persistSession = useCallback((newToken, newUser) => {
    setToken(newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setTokenState(newToken);
    setUser(newUser);
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const data = await authApi.login({ email, password });
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ email, password }) => {
      const data = await authApi.register({ email, password });
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  // FCM-токен регистрируется после входа и при каждом запуске Android-приложения.
  useEffect(() => {
    if (
      !token ||
      !Capacitor.isNativePlatform() ||
      Capacitor.getPlatform() !== 'android'
    ) {
      return undefined;
    }

    let active = true;
    const listeners = [];

    const setupPushNotifications = async () => {
      try {
        const permission = await PushNotifications.checkPermissions();
        let receivePermission = permission.receive;

        if (receivePermission !== 'granted') {
          const requested = await PushNotifications.requestPermissions();
          receivePermission = requested.receive;
        }

        if (!active || receivePermission !== 'granted') {
          return;
        }

        const registrationListener = await PushNotifications.addListener(
          'registration',
          async (registration) => {
            try {
              await authApi.registerDeviceToken(registration.value);
              console.info('TaskFlow: FCM device token registered');
            } catch (error) {
              console.error(
                'TaskFlow: could not send FCM token to API',
                error
              );
            }
          }
        );
        listeners.push(registrationListener);

        const errorListener = await PushNotifications.addListener(
          'registrationError',
          (error) => {
            console.error('TaskFlow: FCM registration failed', error);
          }
        );
        listeners.push(errorListener);

        const receivedListener = await PushNotifications.addListener(
          'pushNotificationReceived',
          (notification) => {
            console.info('TaskFlow: push notification received', notification);
          }
        );
        listeners.push(receivedListener);

        const actionListener = await PushNotifications.addListener(
          'pushNotificationActionPerformed',
          (event) => {
            console.info('TaskFlow: notification opened', event);
          }
        );
        listeners.push(actionListener);

        if (active) {
          await PushNotifications.register();
        }
      } catch (error) {
        console.error('TaskFlow: push notification setup failed', error);
      }
    };

    setupPushNotifications();

    return () => {
      active = false;
      listeners.forEach((listener) => listener.remove());
    };
  }, [token]);

  /** Выход: сначала пытаемся отвязать устройство от аккаунта, затем очищаем сессию. */
  const logout = useCallback(async () => {
    try {
      await authApi.unregisterDeviceToken();
    } catch (error) {
      console.warn('TaskFlow: could not unregister device token', error);
    }

    clearToken();
    localStorage.removeItem(USER_KEY);
    setTokenState(null);
    setUser(null);
  }, []);

  // Синхронизация между вкладками.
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
