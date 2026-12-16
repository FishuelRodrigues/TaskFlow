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
