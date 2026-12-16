import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks';
import { useCategories } from '../hooks/useCategories';
import * as tasksApi from '../api/tasks';
import TaskCard from '../components/TaskCard';
import TaskTable from '../components/TaskTable';
import Pagination from '../components/Pagination';
import Button from '../components/Button';
import Modal from '../components/Modal';
import { TaskSkeleton } from '../components/Spinner';
import { toast } from '../components/Toast';
import { formatError } from '../utils/formatError';

const PAGE_SIZE = 20;

// Вкладки-фильтры по статусу
const STATUS_TABS = [
  { key: 'all', label: 'Все' },
  { key: 'pending', label: 'Активные' },
  { key: 'done', label: 'Выполненные' },
  { key: 'overdue', label: 'Просроченные' },
];

export default function TasksPage() {
  const navigate = useNavigate();

  // Состояние фильтров живёт на странице; хук перезагружает данные по их изменению
  const [status, setStatus] = useState('all');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('deadline');
  const [page, setPage] = useState(1);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filters = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      status: status === 'overdue' ? undefined : status === 'all' ? undefined : status,
      overdue: status === 'overdue' ? true : undefined,
      categoryId: categoryId || undefined,
      sort,
    }),
    [page, status, categoryId, sort]
  );

  const { tasks, total, pages, loading, error, refetch } = useTasks(filters);
  const { categories } = useCategories();

  // id -> категория для отображения названия в карточках/таблице
  const categoryById = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const changeStatus = (next) => {
    setStatus(next);
    setPage(1);
  };

  /** Быстрая отметка выполнения через PUT + оптимистичное обновление */
  const handleToggleDone = async (task) => {
    const nextStatus = task.status === 'done' ? 'pending' : 'done';
    try {
      await tasksApi.updateTask(task.id, { status: nextStatus });
      toast(nextStatus === 'done' ? 'Задача выполнена 🎉' : 'Задача снова активна', 'success');
      refetch();
    } catch (err) {
      toast(formatError(err), 'error');
    }
  };

  const confirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await tasksApi.deleteTask(taskToDelete.id);
      toast('Задача удалена', 'success');
      setTaskToDelete(null);
      refetch();
    } catch (err) {
      toast(formatError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-6">
      {/* Заголовок + кнопка создания */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Мои задачи</h1>
        <Button onClick={() => navigate('/tasks/new')}>+ Создать задачу</Button>
      </div>

      {/* Панель фильтров */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => changeStatus(tab.key)}
              className={`min-h-[40px] rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                status === tab.key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(1);
          }}
          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700"
          aria-label="Фильтр по категории"
        >
          <option value="">Все категории</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700"
          aria-label="Сортировка"
        >
          <option value="deadline">По дедлайну</option>
          <option value="priority">По приоритету</option>
        </select>
      </div>

      {/* Состояния: ошибка / загрузка / пусто / список */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}{' '}
          <button onClick={refetch} className="font-medium underline">
            Повторить
          </button>
        </div>
      )}

      {loading ? (
        <TaskSkeleton />
      ) : tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <p className="text-4xl" aria-hidden="true">🗒️</p>
          <p className="mt-3 font-medium text-slate-700">У вас пока нет задач</p>
          <p className="mt-1 text-sm text-slate-500">
            {status !== 'all' ? 'Попробуйте изменить фильтр.' : 'Создайте первую — и начните планировать день.'}
          </p>
          <Button className="mt-4" onClick={() => navigate('/tasks/new')}>
            Создать задачу
          </Button>
        </div>
      ) : (
        <>
          {/* Карточки на mobile/tablet, таблица на desktop */}
          <div className="space-y-3 lg:hidden">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                categoryName={categoryById[task.category_id]?.name}
                onToggleDone={handleToggleDone}
                onEdit={(t) => navigate(`/tasks/${t.id}/edit`)}
                onDelete={setTaskToDelete}
              />
            ))}
          </div>
          <div className="hidden lg:block">
            <TaskTable
              tasks={tasks}
              categoryById={categoryById}
              onToggleDone={handleToggleDone}
              onEdit={(t) => navigate(`/tasks/${t.id}/edit`)}
              onDelete={setTaskToDelete}
            />
          </div>

          <Pagination page={page} pages={pages} total={total} onChange={setPage} />
        </>
      )}

      {/* Подтверждение удаления */}
      <Modal
        open={Boolean(taskToDelete)}
        title="Удалить задачу?"
        onClose={() => !deleting && setTaskToDelete(null)}
      >
        <p>
          Задача «{taskToDelete?.title}» будет удалена безвозвратно. Это действие нельзя отменить.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setTaskToDelete(null)} disabled={deleting}>
            Отмена
          </Button>
          <Button variant="danger" onClick={confirmDelete} loading={deleting}>
            Удалить
          </Button>
        </div>
      </Modal>
    </div>
  );
}
