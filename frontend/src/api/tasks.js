import client from './client';

// Обёртки над эндпоинтами задач

/**
 * Список задач с фильтрами и пагинацией.
 * @param {object} filters - { page, limit, status, overdue, category_id, sort }
 * @returns {Promise<{ tasks: Array, total: number, page: number, pages: number }>}
 */
export async function fetchTasks(filters = {}) {
  const params = {
    page: filters.page || 1,
    limit: filters.limit || 20,
  };
  if (filters.status) params.status = filters.status;
  if (filters.overdue) params.overdue = true;
  // Backend не поддерживает серверную фильтрацию по категории и сортировку
  // по приоритету — применяем их на клиенте после получения страницы.
  // Сортировка по дедлайну совпадает с порядком backend (deadline ASC NULLS LAST).

  const { data } = await client.get('/tasks', { params });

  let tasks = data.tasks || data.items || [];
  if (filters.categoryId) {
    tasks = tasks.filter((t) => String(t.category_id) === String(filters.categoryId));
  }
  if (filters.sort === 'priority') {
    // Приоритет 3 (высокий) — выше; задачи без дедлайна идут в конец только при sort=deadline
    tasks = [...tasks].sort((a, b) => Number(b.priority) - Number(a.priority));
  }

  return { ...data, tasks };
}

/** Одна задача по id */
export async function fetchTask(id) {
  const { data } = await client.get(`/tasks/${id}`);
  return data;
}

/** Создание задачи */
export async function createTask(payload) {
  const { data } = await client.post('/tasks', payload);
  return data;
}

/** Обновление задачи (частичное — отправляем только изменяемые поля) */
export async function updateTask(id, payload) {
  const { data } = await client.put(`/tasks/${id}`, payload);
  return data;
}

/** Удаление задачи */
export async function deleteTask(id) {
  await client.delete(`/tasks/${id}`);
}
