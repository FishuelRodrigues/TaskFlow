import { useEffect } from 'react';

// Модальное окно (используется для подтверждения удаления)
export default function Modal({ open, title, children, onClose }) {
  // Закрытие по Escape + блокировка прокрутки фона, пока модалка открыта
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      onMouseDown={(e) => {
        // Клик по подложке закрывает окно
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="page-enter w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-2 text-lg font-semibold text-slate-900">{title}</h2>
        <div className="text-sm text-slate-600">{children}</div>
      </div>
    </div>
  );
}
