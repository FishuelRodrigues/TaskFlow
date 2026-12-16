import { useState } from 'react';
import { useCategories } from '../hooks/useCategories';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { toast } from '../components/Toast';
import { formatError } from '../utils/formatError';
import { validateCategoryName } from '../utils/validators';

/**
 * Экран управления категориями (US-6):
 * создание, переименование, удаление с подсчётом задач в каждой.
 */
export default function CategoriesPage() {
  const { categories, loading, error, refetch, createCategory, renameCategory, removeCategory } =
    useCategories();

  // Поле создания новой категории
  const [newName, setNewName] = useState('');
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  // Категория, которую переименовываем: { id, name } | null
  const [editing, setEditing] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Категория, которую удаляем (модалка подтверждения)
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleCreate = async (event) => {
    event.preventDefault();
    const validation = validateCategoryName(newName);
    setCreateError(validation);
    if (validation) return;

    setCreating(true);
    try {
      await createCategory(newName.trim());
      toast('Категория создана', 'success');
      setNewName('');
    } catch (err) {
      toast(formatError(err), 'error');
    } finally {
      setCreating(false);
    }
  };

  const startRename = (category) => {
    setEditing({ id: category.id });
    setEditValue(category.name);
  };

  const handleRename = async (event) => {
    event.preventDefault();
    const validation = validateCategoryName(editValue);
    if (validation) {
      toast(validation, 'error');
      return;
    }

    setSavingEdit(true);
    try {
      await renameCategory(editing.id, editValue.trim());
      toast('Категория переименована', 'success');
      setEditing(null);
    } catch (err) {
      toast(formatError(err), 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await removeCategory(toDelete.id);
      toast('Категория удалена', 'success');
      setToDelete(null);
    } catch (err) {
      toast(formatError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-enter mx-auto max-w-3xl p-4 md:p-6">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Категории</h1>

      {/* Форма создания */}
      <form
        onSubmit={handleCreate}
        className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-start"
        noValidate
      >
        <Input
          id="new-category"
          placeholder="Название новой категории"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          error={createError}
          className="flex-1"
          maxLength={50}
        />
        <Button type="submit" loading={creating}>
          + Добавить
        </Button>
      </form>

      {/* Ошибка загрузки */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}{' '}
          <button onClick={refetch} className="font-medium underline">
            Повторить
          </button>
        </div>
      )}

      {/* Список категорий */}
      {loading ? (
        <Spinner label="Загружаем категории…" />
      ) : categories.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <p className="text-4xl" aria-hidden="true">🗂️</p>
          <p className="mt-3 font-medium text-slate-700">Категорий пока нет</p>
          <p className="mt-1 text-sm text-slate-500">
            Создайте первую категорию, чтобы группировать задачи.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
            >
              <span className="min-w-0 flex-1 truncate font-medium text-slate-900">
                {category.name}
              </span>
              {/* Счётчик задач из поля task_count (GET /api/categories) */}
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                задач: {category.task_count ?? 0}
              </span>
              <button
                onClick={() => startRename(category)}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Переименовать
              </button>
              <button
                onClick={() => setToDelete(category)}
                className="min-h-[44px] rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Модалка переименования */}
      <Modal open={Boolean(editing)} title="Переименовать категорию" onClose={() => !savingEdit && setEditing(null)}>
        <form onSubmit={handleRename} className="space-y-4" noValidate>
          <Input
            id="rename-category"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            maxLength={50}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setEditing(null)} disabled={savingEdit}>
              Отмена
            </Button>
            <Button type="submit" loading={savingEdit}>
              Сохранить
            </Button>
          </div>
        </form>
      </Modal>

      {/* Модалка удаления с предупреждением про задачи */}
      <Modal open={Boolean(toDelete)} title="Удалить категорию?" onClose={() => !deleting && setToDelete(null)}>
        <p>
          Категория «{toDelete?.name}» будет удалена.{' '}
          <strong className="text-slate-900">
            Задачи не удалятся, но потеряют категорию
          </strong>{' '}
          и станут безкатегорийными.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setToDelete(null)} disabled={deleting}>
            Отмена
          </Button>
          <Button variant="danger" onClick={handleDelete} loading={deleting}>
            Удалить
          </Button>
        </div>
      </Modal>
    </div>
  );
}
