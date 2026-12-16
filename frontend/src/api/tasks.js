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
  if (filters.categoryId) params.category_id = filters.categoryId;
  if (filters.sort) params.sort = filters.sort;

  const { data } = await client.get('/tasks', { params });
  return data;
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
