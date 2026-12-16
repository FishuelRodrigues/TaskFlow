# TaskFlow — Инструкция по запуску (для участников проекта)

Документ рассчитан на разработчика/QA, который получил доступ к репозиторию
и хочет поднять backend локально и прогнать запросы.

---

## 1. Что нужно установить

| Приложение        | Зачем                                   | Как проверить          |
|-------------------|------------------------------------------|------------------------|
| Docker Desktop    | Контейнеры: PostgreSQL 15 + Node.js API | `docker --version`     |
| Git               | Клонирование репозитория                | `git --version`        |
| Postman (опционально) | Тестирование REST API                | —                      |

Node.js и PostgreSQL **отдельно ставить не нужно** — всё живёт в контейнерах.

Windows/macOS: скачайте Docker Desktop с docker.com и запустите его
(в настройках включён Compose V2). Linux: `sudo apt install docker.io docker-compose-plugin`.

## 2. Шаги запуска

Откройте терминал (PowerShell / Terminal) и выполните по порядку:

```bash
# 1) Клонируем репозиторий (URL возьмите из GitHub, кнопка Code -> HTTPS)
git clone https://github.com/<ваш-логин>/taskflow.git
cd taskflow

# 2) Переключаемся на нужную ветку (dev — текущая рабочая)
git checkout dev

# 3) Создаём файл с переменными окружения из шаблона
cp backend/.env.example .env
```

Затем откройте файл `.env` в любом редакторе (VS Code, Блокнот) и заполните:

```ini
JWT_SECRET=какая-то-длинная-случайная-строка   # например вывод `openssl rand -hex 32`
PORT=3000
POSTGRES_USER=taskflow
POSTGRES_PASSWORD=taskflow_pass
POSTGRES_DB=taskflow
DATABASE_URL=postgres://taskflow:taskflow_pass@localhost:5432/taskflow
```

Файл `.env` находится в корне репозитория (рядом с docker-compose.yml).
Он добавлен в .gitignore — коммитить его нельзя.

```bash
# 4) Собираем образы и поднимаем оба контейнера (БД + API)
docker compose up --build
```

При первом запуске Docker скачает образы `postgres:15` и `node:20-alpine` — это нормально.
Дождитесь строки в логе:

```
taskflow-api | TaskFlow API listening on port 3000
```

Миграции (`backend/migrations/001..003.sql`) применятся автоматически при старте БД.

## 3. Проверка, что всё работает

В новом терминале:

```bash
curl http://localhost:3000/api/health
# ожидаем: {"status":"ok","service":"taskflow-api"}

curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"qa@example.com","password":"SuperSecret123"}'
# ожидаем JSON с полем token
```

Остановка сервера: `Ctrl+C` в терминале с compose.
Полная остановка с удалением данных БД: `docker compose down -v`.

## 4. Тестирование через Postman

1. Откройте Postman → **Import** → перетащите файл `postman/postman_collection.json`
   (он лежит в репозитории в папке `postman/`).
2. Выберите импортированную коллекцию → вкладка **Variables** → убедитесь,
   что `baseUrl = http://localhost:3000`.
3. Запустите папку **Auth** → запрос **Register** (или **Login**): скрипт теста
   сам сохранит JWT в переменную коллекции `token`.
4. Далее по порядку запускайте запросы из папок **Tasks** и **Categories** —
   они подставляют `{{token}}`, `{{taskId}}`, `{{categoryId}}` автоматически.
5. Быстрый прогон всей цепочки: нажмите **Run collection** (правый верхний угол коллекции).

Ожидаемые коды: register 200/201, CRUD задач 200, создание категории 201,
удаление 204, запрос без токена — 401.

## 5. Частые проблемы

| Симптом | Решение |
|---------|---------|
| `port is already allocated` / 5432 или 3000 заняты | Освободите порт или поменяйте в `.env` `PORT` и в docker-compose.yml маппинг 5432 |
| api падает с `connection refused db:5432` | Дождитесь healthy-статуса БД; пересоберите: `docker compose up --build` |
| Изменения в SQL не применяются | Это init-скрипты, они выполняются только на пустой volumе: `docker compose down -v && docker compose up --build` |
| Старая ветка/код | `git pull origin dev` |

## 6. Работа с git (как у нас в команде)

- Все изменения — через feature-ветку и Pull Request в `dev`:
  ```bash
  git checkout -b feature/task-list-devices dev
  # ... работа ...
  git commit -m "feat: ..."   # Conventional Commits
  git push origin feature/task-list-devices
  # затем создать PR на github.com -> Compare & pull request -> base: dev
  ```
- `dev` мержится в `main` только через PR после code review.
