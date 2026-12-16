import { Outlet } from 'react-router-dom';

// Layout для экранов авторизации: центрированная карточка на градиентном фоне
export default function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 p-4">
      <div className="page-enter w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl text-white">
            ✓
          </span>
          <span className="text-2xl font-bold text-slate-900">TaskFlow</span>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
