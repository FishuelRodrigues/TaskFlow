import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import { toast } from '../components/Toast';

// Инфо-строка «ключ — значение»
function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-3 text-sm last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className="truncate font-medium text-slate-900" title={value}>
        {value || '—'}
      </span>
    </div>
  );
}

/**
 * Экран профиля: данные текущего пользователя + выход из аккаунта.
 * Пункт «Профиль» в нижней мобильной навигации ведёт сюда.
 */
export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast('Вы вышли из аккаунта', 'info');
    navigate('/login', { replace: true });
  };

  // Дата регистрации приходит из API в ISO-формате
  const registeredAt = user?.created_at
    ? new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(
        new Date(user.created_at)
      )
    : null;

  return (
    <div className="page-enter mx-auto max-w-xl p-4 md:p-6">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Профиль</h1>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-4">
          {/* Аватар-инициал из email */}
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold uppercase text-indigo-700">
            {user?.email?.[0] || '?'}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900">{user?.email || 'Неизвестный пользователь'}</p>
            <p className="text-xs text-slate-500">Пользователь TaskFlow</p>
          </div>
        </div>

        <InfoRow label="Email" value={user?.email} />
        <InfoRow label="ID пользователя" value={user?.id != null ? String(user.id) : null} />
        <InfoRow label="Дата регистрации" value={registeredAt} />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button variant="secondary" onClick={() => navigate('/tasks')}>
          ← К списку задач
        </Button>
        <Button variant="danger" onClick={handleLogout} className="sm:ml-auto">
          Выйти из аккаунта
        </Button>
      </div>
    </div>
  );
}
