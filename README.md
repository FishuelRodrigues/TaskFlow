# TaskFlow — планировщик задач

TaskFlow — приложение для управления личными задачами и категориями.
Проект включает React/Vite frontend, Node.js/Express API, PostgreSQL и
Android-клиент на Capacitor.

## Технологии

- Frontend: React 18, Vite, Tailwind CSS, React Router, Capacitor 6.
- Backend: Node.js 20, Express 4, PostgreSQL 15, JWT, bcrypt, Firebase Admin.
- Android: Capacitor WebView, Firebase Cloud Messaging и Gradle-проект.

## Быстрый запуск backend

Требуется Docker Desktop с Docker Compose V2.

```powershell
git clone https://github.com/FishuelRodrigues/TaskFlow.git
cd TaskFlow
Copy-Item backend/.env.example .env
```

В корневом `.env` замените `JWT_SECRET` случайной строкой не короче
32 символов. Для FCM положите секрет Firebase Admin в корень проекта
под именем `firebase-service-account.json`. Не коммитьте этот файл.
Затем запустите:

```powershell
docker compose up --build
```

API доступен по адресу `http://localhost:3000`.
Проверка: `http://localhost:3000/api/health`.

## Запуск frontend

Создайте `frontend/.env` на основе `frontend/.env.example`:

```ini
VITE_API_URL=http://localhost:3000
```

Затем:

```powershell
cd frontend
npm install
npm run dev
```

Откройте локальный адрес Vite, напечатанный в терминале.

## Android

Для локальной установки на телефон задайте в `frontend/.env`
IP-адрес компьютера в Wi-Fi сети вместо localhost, например
`VITE_API_URL=http://192.168.1.50:3000`. Убедитесь, что
`http://192.168.1.50:3000/api/health` открывается в браузере телефона.

При установленных Node.js 20, JDK 17 и Android SDK выполните:

```powershell
cd frontend
npm install
npm run android:apk
```

APK будет создан в
`frontend/android/app/build/outputs/apk/debug/app-debug.apk`.

Подробные шаги: [docs/RUN_GUIDE.md](docs/RUN_GUIDE.md) и
[docs/ANDROID.md](docs/ANDROID.md).

## API

- `POST /api/auth/register`, `POST /api/auth/login`
- `POST/DELETE /api/auth/device-token`
- `POST /api/auth/test-notification`
- `GET/POST /api/tasks`, `GET/PUT/DELETE /api/tasks/:id`
- `GET/POST /api/categories`, `PUT/DELETE /api/categories/:id`

Для задач и категорий требуется заголовок
`Authorization: Bearer <token>`. Пароль должен быть не короче 8 символов.
Названия задач поддерживают Unicode, включая кириллицу.

## Push-уведомления

Добавлена базовая интеграция Android push через Firebase Cloud Messaging:
получение FCM-токена, привязка к аккаунту и тестовая отправка через Firebase
Admin. Автоматические напоминания о сроках задач ещё не реализованы.
Инструкция по настройке и проверке: [docs/ANDROID.md](docs/ANDROID.md).

## Переменные окружения

Шаблон backend: `backend/.env.example` (копируется в корень проекта).
Шаблон frontend: `frontend/.env.example`. Файлы `.env` не коммитить.
