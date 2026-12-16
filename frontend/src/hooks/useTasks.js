import { useCallback, useEffect, useRef, useState } from 'react';
import * as tasksApi from '../api/tasks';
import { formatError } from '../utils/formatError';

/**
 * Хук загрузки списка задач с фильтрами, пагинацией и loading/error состояниями.
 * @param {object} filters - { page, limit, status, overdue, categoryId, sort }
 */
export function useTasks(filters = {}) {
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Чтобы не плодить пересоздание функций при каждом рендере
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Сериализуем фильтры в стабильный ключ — перезагружаем только при реальных изменениях
  const filtersKey = JSON.stringify(filters);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await tasksApi.fetchTasks(JSON.parse(filtersKey));
      if (!mountedRef.current) return;
      setTasks(data.tasks || data.items || []);
      setTotal(data.total ?? 0);
      setPages(data.pages ?? 1);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(formatError(err));
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [filtersKey]);

  useEffect(() => {
    load();
  }, [load]);

  return { tasks, total, pages, loading, error, refetch: load };
}

/** Хук загрузки одной задачи (для формы редактирования) */
export function useTask(id) {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Для режима создания (без id) ничего грузить не нужно
    if (!id) {
      setTask(null);
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const data = await tasksApi.fetchTask(id);
        if (!cancelled) setTask(data.task || data);
      } catch (err) {
        if (!cancelled) setError(formatError(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return { task, loading, error };
}
