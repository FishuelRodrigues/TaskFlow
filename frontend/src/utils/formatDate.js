// Утилиты форматирования дат (ISO строки от API -> отображение в UI)

const DATE_FMT = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
});

const DATETIME_FMT = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

/** Форматирует дату для таблицы/карточки: "15 мар, 14:30" */
export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return DATETIME_FMT.format(d);
}

/** Форматирует только день/месяц (для компактных меток) */
export function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return DATE_FMT.format(d);
}

/** Просрочена ли задача: дедлайн в прошлом и задача не выполнена */
export function isOverdue(task) {
  if (!task.deadline || task.status === 'done') return false;
  return new Date(task.deadline).getTime() < Date.now();
}

/**
 * Приводит ISO-строку дедлайна к значению для input[type="datetime-local"].
 * datetime-local ожидает формат "YYYY-MM-DDTHH:mm" в локальном времени.
 */
export function toDatetimeLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

/** Минимально допустимое значение дедлайна (сейчас) для datetime-local */
export function nowAsDatetimeLocal() {
  return toDatetimeLocal(new Date().toISOString());
}
