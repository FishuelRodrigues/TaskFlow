import client from './client';

// Обёртки над эндпоинтами категорий

/** Список категорий (каждая с полем task_count) */
export async function fetchCategories() {
  const { data } = await client.get('/categories');
  // Backend может вернуть как массив, так и объект { categories: [...] }
  return Array.isArray(data) ? data : data.categories || [];
}

/** Создание категории */
export async function createCategory(name) {
  const { data } = await client.post('/categories', { name });
  return data;
}

/** Переименование категории */
export async function updateCategory(id, name) {
  const { data } = await client.put(`/categories/${id}`, { name });
  return data;
}

/** Удаление категории (связанные задачи получают category_id = NULL) */
export async function deleteCategory(id) {
  await client.delete(`/categories/${id}`);
}
