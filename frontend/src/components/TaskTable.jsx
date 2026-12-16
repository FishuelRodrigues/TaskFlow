import PriorityBadge from './PriorityBadge';
import { formatDate, isOverdue } from '../utils/formatDate';

// Таблица задач для desktop (>=1024px)
export default function TaskTable({ tasks, categoryById, onToggleDone, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3 w-12">✓</th>
            <th className="px-4 py-3">Задача</th>
            <th className="px-4 py-3">Приоритет</th>
            <th className="px-4 py-3">Дедлайн</th>
            <th className="px-4 py-3">Категория</th>
            <th className="px-4 py-3 text-right">Действия</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tasks.map((task) => {
            const done = task.status === 'done';
            const overdue = isOverdue(task);
            const category = task.category_id ? categoryById[task.category_id] : null;

            return (
              <tr key={task.id} className={done ? 'opacity-60' : 'hover:bg-slate-50'}>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => onToggleDone(task)}
                    className="h-4 w-4 accent-indigo-600"
                    aria-label={`Выполнение задачи ${task.title}`}
                  />
                </td>
                <td className="max-w-xs px-4 py-3">
                  <p className={`font-medium text-slate-900 ${done ? 'line-through' : ''}`}>
                    {task.title}
                  </p>
                  {task.description && (
                    <p className="truncate text-xs text-slate-500">{task.description}</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <PriorityBadge priority={Number(task.priority)} />
                </td>
                <td className={`px-4 py-3 whitespace-nowrap ${overdue ? 'font-bold text-red-600' : 'text-slate-600'}`}>
                  {task.deadline ? formatDate(task.deadline) : '—'}
                  {overdue && ' ⚠'}
                </td>
                <td className="px-4 py-3 text-slate-600">{category?.name || '—'}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    onClick={() => onEdit(task)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
                  >
                    Редактировать
                  </button>
                  <button
                    onClick={() => onDelete(task)}
                    className="ml-1 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
