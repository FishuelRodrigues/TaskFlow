import PriorityBadge from './PriorityBadge';
import { formatDate, isOverdue } from '../utils/formatDate';

// Обрезка длинного текста с многоточием
function truncate(text, max = 80) {
  if (!text) return '';
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

/**
 * Карточка задачи (mobile/tablet).
 * Чекбокс "Выполнено" — быстрая отметка через PUT на уровне страницы.
 */
export default function TaskCard({ task, categoryName, onToggleDone, onEdit, onDelete }) {
  const done = task.status === 'done';
  const overdue = isOverdue(task);

  return (
    <article
      className={`rounded-xl border bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${
        done ? 'border-slate-200 opacity-70' : 'border-slate-200'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Чекбокс выполнения — крупная тач-цель */}
        <label className="mt-0.5 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center">
          <input
            type="checkbox"
            checked={done}
            onChange={() => onToggleDone(task)}
            className="h-5 w-5 accent-indigo-600"
            aria-label={done ? 'Отметить как невыполненную' : 'Отметить как выполненную'}
          />
        </label>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`font-semibold text-slate-900 ${done ? 'line-through text-slate-500' : ''}`}
            >
              {task.title}
            </h3>
            <PriorityBadge priority={Number(task.priority)} withLabel={false} />
          </div>

          {task.description && (
            <p className="mt-1 break-words text-sm text-slate-600">{truncate(task.description)}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            {task.deadline && (
              <span className={overdue ? 'font-bold text-red-600' : ''}>
                📅 {formatDate(task.deadline)}
                {overdue && ' · просрочено'}
              </span>
            )}
            {categoryName && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                🗂 {categoryName}
              </span>
            )}
          </div>

          <div className="mt-3 flex gap-2">
            <button
              onClick={() => onEdit(task)}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Редактировать
            </button>
            <button
              onClick={() => onDelete(task)}
              className="min-h-[44px] rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Удалить
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
