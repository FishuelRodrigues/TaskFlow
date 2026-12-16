import { useCallback, useEffect, useState } from 'react';
import * as categoriesApi from '../api/categories';
import { formatError } from '../utils/formatError';

/**
 * Хук загрузки категорий + CRUD-операции с автоматическим обновлением списка.
 */
export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await categoriesApi.fetchCategories();
      setCategories(data);
    } catch (err) {
      setError(formatError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /** Создать категорию и обновить список */
  const createCategory = useCallback(
    async (name) => {
      await categoriesApi.createCategory(name);
      await load();
    },
    [load]
  );

  /** Переименовать категорию и обновить список */
  const renameCategory = useCallback(
    async (id, name) => {
      await categoriesApi.updateCategory(id, name);
      await load();
    },
    [load]
  );

  /** Удалить категорию и обновить список */
  const removeCategory = useCallback(
    async (id) => {
      await categoriesApi.deleteCategory(id);
      await load();
    },
    [load]
  );

  return { categories, loading, error, refetch: load, createCategory, renameCategory, removeCategory };
}
