import axios from 'axios';

// Базовый URL берём из переменной окружения (см. .env / .env.example) — не хардкодим!
const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  // Без VITE_API_URL приложение не сможет обращаться к API — сообщаем разработчику
  throw new Error('Не задана переменная окружения VITE_API_URL (скопируйте .env.example в .env)');
}

export const TOKEN_KEY = 'taskflow_token';

const client = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

/** Сохраняет JWT в localStorage */
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

/** Читает JWT из localStorage */
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

/** Удаляет JWT (выход / протухшая сессия) */
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// Интерцептор запроса: добавляем Authorization: Bearer <token>, если он есть
client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Интерцептор ответа: при 401 очищаем токен и редиректим на страницу входа.
// Исключение — сами эндпоинты auth (неверный email/пароль тоже возвращает 401,
// но это ошибка формы, а не протухшая сессия).
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthEndpoint = /\/api\/auth\//.test(error.config?.url || '');

    if (status === 401 && !isAuthEndpoint) {
      clearToken();
      // Hard-redirect гарантирует очистку состояния приложения
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);

export default client;
