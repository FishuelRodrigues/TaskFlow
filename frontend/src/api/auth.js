import client from './client';

// Обёртки над эндпоинтами авторизации

/** Регистрация: возвращает { user, token } */
export async function register({ email, password }) {
  const { data } = await client.post('/auth/register', { email, password });
  return data;
}

/** Вход: возвращает { user, token } */
export async function login({ email, password }) {
  const { data } = await client.post('/auth/login', { email, password });
  return data;
}

/** Привязывает FCM-токен текущего Android-устройства к аккаунту. */
export async function registerDeviceToken(deviceToken) {
  const { data } = await client.post('/auth/device-token', {
    device_token: deviceToken,
  });
  return data;
}

/** Отвязывает FCM-токен от текущего аккаунта. */
export async function unregisterDeviceToken() {
  const { data } = await client.delete('/auth/device-token');
  return data;
}

/** Отправляет тестовое push-уведомление на своё устройство. */
export async function sendTestNotification() {
  const { data } = await client.post('/auth/test-notification');
  return data;
}
