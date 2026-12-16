import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as tasksApi from '../api/tasks';
import { useTask } from '../hooks/useTasks';
import { useCategories } from '../hooks/useCategories';
import Button from '../components/Button';
import Input from '../components/Input';
import Spinner from '../components/Spinner';
import { toast } from '../components/Toast';
import { formatError } from '../utils/formatError';
import { validateTaskForm } from '../utils/validators';
import { nowAsDatetimeLocal, toDatetimeLocal } from '../utils/formatDate';

// Пустая форма по умолчанию (приоритет — средний)
const EMPTY_FORM = {
  title: '',
  description: '',
  priority: '2',
  deadline: '',
  categoryId: '',
};

/**
 * Экран создания (/tasks/new) и редактирования (/tasks/:id/edit) задачи.
 * Один компонент на оба режима — различаем по наличию :id в маршруте.
 */
export default function TaskFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { task, loading: loadingTask, error: loadError } = useTask(isEdit ? id : null);
  const { categories, loading: loadingCategories } = useCategories();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  // Заполняем форму данными задачи при загрузке (режим редактирования)
  useEffect(() => {
    if (!task) return;
    setForm({
      title: task.title || '',
      description: task.description || '',
      priority: String(task.priority ?? 2),
      deadline: toDatetimeLocal(task.deadline),
      categoryId: task.category_id ? String(task.category_id) : '',
    });
  }, [task]);

  // Валидируем на лету, только после первой попытки сохранить —
  // чтобы не «пугать» пользователя красными ошибками при первом вводе
  useEffect(() => {
    if (touched) setErrors(validateTaskForm(form));
  }, [form, touched]);

  const setField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // Минимальная дата дедлайна для datetime-local («нельзя выбрать прошедшую дату»)
  const minDeadline = useMemo(() => nowAsDatetimeLocal(), []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched(true);

    const validationErrors = validateTaskForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      toast('Исправьте ошибки в форме', 'error');
      return;
    }

    // Собираем payload в формате API (snake_case); пустые поля отправляем как null
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      priority: Number(form.priority),
      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      category_id: form.categoryId ? Number(form.categoryId) : null,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await tasksApi.updateTask(id, payload);
        toast('Задача обновлена', 'success');
      } else {
        await tasksApi.createTask(payload);
        toast('Задача создана', 'success');
      }
      navigate('/tasks', { replace: true });
    } catch (err) {
      toast(formatError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  // Состояния загрузки данных существующей задачи
  if (isEdit && loadingTask) return <Spinner label="Загружаем задачу…" />;
  if (isEdit && loadError) {
    return (
      <div className="mx-auto max-w-xl p-6 text-center">
        <p className="text-red-600">{loadError}</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate('/tasks')}>
          ← К списку задач
        </Button>
      </div>
    );
  }

  return (
    <div className="page-enter mx-auto max-w-xl p-4 md:p-6">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">
        {isEdit ? 'Редактирование задачи' : 'Новая задача'}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        noValidate
      >
        <Input
          id="title"
          label="Название *"
          placeholder="Например: подготовить отчёт"
          value={form.title}
          onChange={setField('title')}
          error={errors.title}
          maxLength={200}
          autoFocus
        />

        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700">
            Описание
          </label>
          <textarea
            id="description"
            rows={3}
            placeholder="Необязательные детали задачи"
            value={form.description}
            onChange={setField('description')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="priority" className="mb-1 block text-sm font-medium text-slate-700">
              Приоритет
            </label>
            <select
              id="priority"
              value={form.priority}
              onChange={setField('priority')}
              className={`min-h-[44px] w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none focus:ring-2 ${
                errors.priority
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
              }`}
            >
              <option value="1">🟢 Низкий</option>
              <option value="2">🟡 Средний</option>
              <option value="3">🔴 Высокий</option>
            </select>
            {errors.priority && <p className="mt-1 text-xs text-red-600">{errors.priority}</p>}
          </div>

          <Input
            id="deadline"
            type="datetime-local"
            label="Дедлайн"
            hint="Нельзя выбрать прошедшую дату"
            value={form.deadline}
            onChange={setField('deadline')}
            min={minDeadline}
            error={errors.deadline}
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-slate-700">
            Категория
          </label>
          <select
            id="category"
            value={form.categoryId}
            onChange={setField('categoryId')}
            disabled={loadingCategories}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50"
          >
            <option value="">Без категории</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {!loadingCategories && categories.length === 0 && (
            <p className="mt-1 text-xs text-slate-500">
              Категорий пока нет — можно создать на экране «Категории».
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={() => navigate('/tasks')} disabled={saving}>
            Отмена
          </Button>
          <Button type="submit" loading={saving}>
            Сохранить
          </Button>
        </div>
      </form>
    </div>
  );
}
