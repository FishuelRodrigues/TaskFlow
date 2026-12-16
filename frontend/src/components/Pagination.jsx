import Button from './Button';

// Пагинация: предыдущая / номера страниц / следующая
export default function Pagination({ page, pages, total, onChange }) {
  if (pages <= 1) return null;

  // Показываем максимум 5 номеров вокруг текущей страницы
  const windowSize = 5;
  let start = Math.max(1, page - Math.floor(windowSize / 2));
  const end = Math.min(pages, start + windowSize - 1);
  start = Math.max(1, end - windowSize + 1);
  const nums = [];
  for (let i = start; i <= end; i += 1) nums.push(i);

  return (
    <div className="mt-6 flex items-center justify-between gap-2">
      <p className="text-xs text-slate-500">
        Всего: {total} · стр. {page} из {pages}
      </p>
      <div className="flex items-center gap-1">
        <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          ←
        </Button>
        {nums.map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`min-h-[44px] min-w-[44px] rounded-lg text-sm font-medium transition-colors ${
              n === page
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {n}
          </button>
        ))}
        <Button variant="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>
          →
        </Button>
      </div>
    </div>
  );
}
