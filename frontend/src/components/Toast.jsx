import { useEffect, useState } from 'react';

// Простые toast-уведомления: модульный стор без внешних зависимостей
let listeners = [];
let nextId = 1;

/** Показать toast: type = 'success' | 'error' | 'info' */
export function toast(message, type = 'success') {
  const item = { id: nextId++, message, type };
  listeners = [...listeners, item];
  notify();
  // Автоскрытие через 3.5 секунды
  setTimeout(() => dismiss(item.id), 3500);
}

function dismiss(id) {
  listeners = listeners.filter((t) => t.id !== id);
  notify();
}

function notify() {
  listeners.forEach((l) => l());
}

const TYPE_STYLES = {
  success: 'bg-emerald-600 text-white',
  error: 'bg-red-600 text-white',
  info: 'bg-slate-800 text-white',
};

export default function ToastContainer() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const listener = () => setItems([...listeners]);
    listeners = [...listeners, listener];
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4">
      {items.map((t) => (
        <div
          key={t.id}
          role="alert"
          className={`page-enter pointer-events-auto w-full max-w-sm rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${
            TYPE_STYLES[t.type] || TYPE_STYLES.info
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
