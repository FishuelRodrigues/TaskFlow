// Цветовая метка приоритета: 3 — красный (высокий), 2 — жёлтый, 1 — зелёный (низкий)
const STYLES = {
  3: { dot: 'bg-red-500', badge: 'bg-red-50 text-red-700 border-red-200', label: 'Высокий' },
  2: { dot: 'bg-yellow-400', badge: 'bg-yellow-50 text-yellow-700 border-yellow-200', label: 'Средний' },
  1: { dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Низкий' },
};

export default function PriorityBadge({ priority, withLabel = true }) {
  const style = STYLES[priority] || STYLES[1];

  if (!withLabel) {
    // Компактная точка для таблицы
    return (
      <span
        className={`inline-block h-3 w-3 rounded-full ${style.dot}`}
        title={style.label}
        aria-label={`Приоритет: ${style.label}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${style.badge}`}
    >
      <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
      {style.label}
    </span>
  );
}
