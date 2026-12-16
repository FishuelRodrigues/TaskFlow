// Маппинг HTTP-кодов ошибок API на понятные пользователю сообщения
const STATUS_MESSAGES = {
  400: 'Проверьте введённые данные — запрос содержит ошибки.',
  401: 'Сессия истекла или данные для входа неверны. Войдите снова.',
  403: 'Недостаточно прав для этого действия.',
  404: 'Запрошенный ресурс не найден.',
  409: 'Такая запись уже существует (возможно, email занят).',
  422: 'Данные не прошли проверку на сервере.',
  500: 'На сервере произошла ошибка. Попробуйте позже.',
};

/**
 * Возвращает человекочитаемое сообщение об ошибке из объекта axios Error.
 * Приоритет: сообщение от сервера -> маппинг по статусу -> generic.
 */
export function formatError(error) {
  if (!error) return 'Неизвестная ошибка.';

  // Ошибка сети / сервер недоступен
  if (error.request && !error.response) {
    return 'Сервер недоступен. Проверьте подключение к интернету и запущен ли backend.';
  }

  const status = error.response?.status;
  const serverMessage = error.response?.data?.error || error.response?.data?.message;

  if (typeof serverMessage === 'string' && serverMessage.trim()) {
    return serverMessage;
  }
  if (status && STATUS_MESSAGES[status]) {
    return STATUS_MESSAGES[status];
  }
  return error.message || 'Что-то пошло не так. Попробуйте ещё раз.';
}
