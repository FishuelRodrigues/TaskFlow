import { useEffect, useState } from 'react';

// Простые toast-уведомления: модульный стор без внешних зависимостей.
// ВАЖНО: сообщения и подписчики на перерисовку хранятся в РАЗНЫХ массивах.
// (Раньше они лежали в одном списке `listeners`, из-за чего notify() пытался
// вызвать объект сообщения как функцию -> "l is not a function", а filter()
// удалял не те элементы -> тосты «Задача создана» не исчезали.)
let messages = [];
let subscribers = [];
let nextId = 1;

/** Показать toast: type = 'success' | 'error' | 'info' */
export function toast(message, type = 'success') {
  const item = { id: nextId++, message, type };
  messages = [...messages, item];
  notify();
  // Автоскрытие через 3.5 секунды
  setTimeout(() => dismiss(item.id), 3500);
}

function dismiss(id) {
  messages = messages.filter((m) => m.id !== id);
  notify();
}

function notify() {
  // Вызываем только подписчиков-функции; guard на typeof — дополнительная защита
  subscribers.forEach((fn) => {
    if (typeof fn === 'function') fn();
  });
}

const TYPE_STYLES = {
  success: 'bg-emerald-600 text-white',
  error: 'bg-red-600 text-white',
  info: 'bg-slate-800 text-white',
};

export default function ToastContainer() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const listener = () => setItems([...messages]);
    subscribers = [...subscribers, listener];
    // При монтировании подхватываем уже существующие сообщения
    setItems([...messages]);
    return () => {
      subscribers = subscribers.filter((fn) => fn !== listener);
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
