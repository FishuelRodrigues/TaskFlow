import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from '../components/Toast';

// Ссылка навигации с подсветкой активного раздела
function NavLinkItem({ to, label, icon, active }) {
  return (
    <Link
      to={to}
      className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <span aria-hidden="true">{icon}</span>
      {label}
    </Link>
  );
}

/**
 * Основной layout авторизованной части:
 * - Desktop (>=1024px): постоянный сайдбар слева
 * - Tablet: сайдбар по гамбургеру (overlay)
 * - Mobile (<768px): нижняя навигация (tab bar)
 */
export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Путь для подсветки активных пунктов
  const path = window.location.pathname;

  const handleLogout = () => {
    logout();
    toast('Вы вышли из аккаунта', 'info');
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <nav className="flex h-full flex-col gap-1 p-4">
      <div className="mb-6 flex items-center gap-2 px-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">✓</span>
        <span className="text-lg font-bold text-slate-900">TaskFlow</span>
      </div>
      <NavLinkItem to="/tasks" label="Задачи" icon="📋" active={path.startsWith('/tasks')} />
      <NavLinkItem to="/categories" label="Категории" icon="🗂️" active={path.startsWith('/categories')} />
      <div className="mt-auto border-t border-slate-200 pt-4">
        <p className="truncate px-3 text-xs text-slate-500" title={user?.email}>
          {user?.email}
        </p>
        <button
          onClick={handleLogout}
          className="mt-2 flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
        >
          <span aria-hidden="true">🚪</span> Выйти
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen lg:flex">
      {/* Сайдбар: всегда виден на desktop, на tablet — по гамбургеру */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="page-enter absolute inset-y-0 left-0 w-64 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Верхняя панель с гамбургером для планшетов */}
      <header className="sticky top-0 z-30 flex min-h-[56px] items-center gap-3 border-b border-slate-200 bg-white px-4 lg:hidden">
        <button
          onClick={() => setSidebarOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Открыть меню"
        >
          ☰
        </button>
        <span className="text-base font-bold text-slate-900">TaskFlow</span>
        <button
          onClick={handleLogout}
          className="ml-auto text-sm font-medium text-red-600 hover:underline"
        >
          Выйти
        </button>
      </header>

      {/* Контент */}
      <main className="page-enter flex-1 pb-20 md:pb-8 lg:pl-0">
        <Outlet />
      </main>

      {/* Нижняя навигация только на мобильном */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-slate-200 bg-white md:hidden">
        {[
          { to: '/tasks', label: 'Задачи', icon: '📋' },
          { to: '/categories', label: 'Категории', icon: '🗂️' },
          { to: '/profile', label: 'Профиль', icon: '👤' },
        ].map((item) => {
          const active = path.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                active ? 'text-indigo-600' : 'text-slate-500'
              }`}
            >
              <span className="text-lg" aria-hidden="true">
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
