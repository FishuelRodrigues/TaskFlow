// Спиннер загрузки (для экранов и зон данных)
export default function Spinner({ size = 'lg', label = 'Загрузка…' }) {
  const dim = size === 'sm' ? 'h-5 w-5 border-2' : 'h-9 w-9 border-4';
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-500" role="status">
      <span className={`${dim} animate-spin rounded-full border-indigo-600 border-t-transparent`} aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

/** Скелетон-карточка для списка задач на время загрузки */
export function TaskSkeleton() {
  return (
    <div className="animate-pulse space-y-3" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-2 h-4 w-1/3 rounded bg-slate-200" />
          <div className="mb-2 h-3 w-2/3 rounded bg-slate-100" />
          <div className="h-3 w-1/4 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
