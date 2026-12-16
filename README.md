# TaskFlow — Планировщик задач (этап 2: Backend API)

Веб-планировщик задач с push-уведомлениями о просроченных задачах.
Этот репозиторий содержит backend-часть: Node.js + Express + PostgreSQL 15, запуск через Docker Compose.

## Технологии

- Node.js 20 (Express 4)
- PostgreSQL 15 (сырой SQL через `pg`, без ORM)
- JWT-аутентификация, bcrypt (12 раундов)
- Docker / docker-compose

## Быстрый старт

Требуется установленный Docker Desktop (или Docker Engine + docker compose plugin).

```bash
# 1. Клонировать репозиторий
git clone <URL_репозитория> taskflow && cd taskflow

# 2. Создать файл окружения
cp backend/.env.example .env
# отредактируйте .env: задайте JWT_SECRET и PORT

# 3. Поднять БД и API
docker compose up --build
```

API будет доступен на `http://localhost:3000`.
Миграции из `backend/migrations/*.sql` применяются автоматически при первом старте контейнера Postgres.

Остановка: `Ctrl+C`, затем `docker compose down` (с удалением данных: `docker compose down -v`).

## Переменные окружения (.env)

| Переменная        | Описание                                        | Пример                                   |
|-------------------|--------------------------------------------------|------------------------------------------|
| DATABASE_URL      | Строка подключения к PostgreSQL                  | postgres://taskflow:pass@db:5432/taskflow|
| JWT_SECRET        | Секрет подписи JWT (длинная случайная строка)    | openssl rand -hex 32                     |
| PORT              | Порт HTTP-сервера                                | 3000                                     |
| POSTGRES_USER     | Пользователь Postgres (для compose)              | taskflow                                 |
| POSTGRES_PASSWORD | Пароль Postgres (для compose)                    | taskflow_pass                            |
| POSTGRES_DB       | Имя БД (для compose)                             | taskflow                                 |

Файл `.env` в git не попадает (см. .gitignore). Шаблон — `backend/.env.example`.

## Эндпоинты

### Аутентификация
| Метод | Путь                 | Описание                              |
|-------|----------------------|---------------------------------------|
| POST  | /api/auth/register   | Регистрация { email, password, device_token? } |
| POST  | /api/auth/login      | Вход, возвращает JWT (24 часа)        |

### Задачи (нужен заголовок `Authorization: Bearer <token>`)
| Метод  | Путь            | Описание                          |
|--------|-----------------|-----------------------------------|
| POST   | /api/tasks      | Создать задачу                    |
| GET    | /api/tasks      | Список своих задач (?page=&limit=&status=&overdue=true) |
| GET    | /api/tasks/:id  | Одна задача                       |
| PUT    | /api/tasks/:id  | Обновить задачу                   |
| DELETE | /api/tasks/:id  | Удалить задачу                    |

Поля задачи: title*, description, priority (1/2/3), status (pending/done), deadline (ISO 8601), category_id.

### Категории (нужен токен)
| Метод  | Путь                  | Описание                |
|--------|-----------------------|-------------------------|
| POST   | /api/categories       | Создать категорию {name}|
| GET    | /api/categories       | Список своих категорий  |
| PUT    | /api/categories/:id   | Переименовать          |
| DELETE | /api/categories/:id   | Удалить (задачи отвязываются)|

## Тестирование через Postman

1. Откройте Postman → Import → выберите файл `postman/postman_collection.json`.
2. В настройках коллекции (Variables) проверьте `baseUrl` (по умолчанию http://localhost:3000).
3. Выполните **Auth → Register** (или **Login**) — токен сохранится автоматически.
4. Запускайте папки Tasks и Categories по порядку; тесты проверяют коды ответов.

## Структура проекта

```
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── .env.example
│   ├── migrations/          # SQL-миграции (001..003)
│   └── src/
│       ├── server.js        # точка входа Express
│       ├── db.js            # пул pg, хелпер query()
│       ├── middleware/auth.js
│       └── routes/          # auth.js, tasks.js, categories.js
├── postman/postman_collection.json
└── docs/RUN_GUIDE.md        # подробная инструкция по запуску
```

## Разработка без Docker

```bash
cd backend
npm install
cp .env.example .env   # заполнить DATABASE_URL / JWT_SECRET
npm run dev            # node --watch
```

> ⚠️ **Security notice:** the previous hardcoded development JWT secret
> (`secret123`) is considered **compromised and rotated**. The server now
> reads `JWT_SECRET` from the environment and refuses to start without a
> strong value (≥ 32 chars). All tokens signed with the old secret are
> invalid — users must log in again. Generate a new one, e.g.:
> `openssl rand -hex 32`
