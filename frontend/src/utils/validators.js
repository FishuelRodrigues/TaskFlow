// Клиентская валидация форм (общая для всех экранов)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  if (!email.trim()) return 'Укажите email.';
  if (!EMAIL_RE.test(email.trim())) return 'Некорректный формат email.';
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Укажите пароль.';
  if (password.length < 8) return 'Пароль должен быть не короче 8 символов.';
  return '';
}

export function validatePasswordConfirm(password, confirm) {
  if (confirm !== password) return 'Пароли не совпадают.';
  return '';
}

/** Валидация формы задачи; возвращает объект { поле: сообщение } */
export function validateTaskForm(values) {
  const errors = {};
  const title = typeof values.title === 'string' ? values.title.trim() : '';

  if (!title) {
    errors.title = 'Название обязательно.';
  } else if (title.length > 200) {
    errors.title = 'Название слишком длинное (максимум 200 символов).';
  }

  // Кириллица и другие Unicode-символы разрешены.
  // Приоритет: целое 1..3 (см. интерфейс и API).
  const priority = Number(values.priority);
  if (![1, 2, 3].includes(priority)) {
    errors.priority = 'Выберите приоритет.';
  }

  // Дедлайн опционален, но если указан — не может быть в прошлом.
  if (values.deadline) {
    const deadlineTs = new Date(values.deadline).getTime();
    if (Number.isNaN(deadlineTs)) {
      errors.deadline = 'Некорректная дата дедлайна.';
    } else if (deadlineTs < Date.now() - 60_000) {
      errors.deadline = 'Дедлайн не может быть в прошлом.';
    }
  }

  return errors;
}

/** Валидация формы категории */
export function validateCategoryName(name) {
  if (!name.trim()) return 'Укажите название категории.';
  if (name.trim().length > 50) return 'Название слишком длинное (максимум 50 символов).';
  return '';
}
