# TaskFlow — инструкция по запуску

Инструкция для Windows (PowerShell) и других систем. Проект состоит из backend
(Node.js/Express), PostgreSQL и frontend (React/Vite). Android-приложение
собирается из frontend через Capacitor.

## 1. Что установить

- Git.
- Docker Desktop с Compose V2 — для backend и PostgreSQL.
- Node.js 20 LTS — для frontend.
- Для Android: Android Studio, Android SDK Platform 34 и JDK 17.

## 2. Получение проекта и запуск backend

```powershell
git clone https://github.com/FishuelRodrigues/TaskFlow.git
cd TaskFlow
git checkout feature/final-practice-completion
Copy-Item backend/.env.example .env
```

Откройте корневой файл `.env`. Установите `JWT_SECRET` в случайную строку
не короче 32 символов. Например, в PowerShell:

```powershell
$secret = -join ((1..4 | ForEach-Object {
  [guid]::NewGuid().ToString("N")
}))
```

Сохраните значение в `.env`. Не публикуйте и не отправляйте этот файл.
Параметры PostgreSQL в примере предназначены для локальной разработки.

Запустите Docker Desktop, затем из корня проекта:

```powershell
docker compose up --build
```

Проверка в браузере: `http://localhost:3000/api/health`.
Ожидаемый ответ: `{"status":"ok","service":"taskflow-api"}`.

При первом запуске PostgreSQL применяет SQL-файлы из `backend/migrations`.
Для остановки нажмите Ctrl+C, затем выполните `docker compose down`.
Не используйте `docker compose down -v`, если хотите сохранить данные БД.

## 3. Запуск frontend в браузере

В новом окне PowerShell:

```powershell
cd frontend
Copy-Item .env.example .env
```

В `frontend/.env` для запуска на этом же компьютере оставьте:

```ini
VITE_API_URL=http://localhost:3000
```

Затем:

```powershell
npm install
npm run dev
```

Откройте адрес Vite, который появится в терминале (обычно
`http://localhost:5173`).

## 4. Сборка и установка Android-приложения

Для установки на телефон по APK и backend должны быть доступны из одной
локальной Wi-Fi сети. Узнайте IPv4-адрес компьютера командой
`ipconfig` и найдите адрес активного Wi-Fi адаптера.

Измените `frontend/.env`:

```ini
VITE_API_URL=http://АДРЕС_КОМПЬЮТЕРА:3000
```

Например, если IPv4 компьютера `192.168.1.50`, используйте
`http://192.168.1.50:3000`. Не указывайте localhost: внутри телефона
localhost указывает на сам телефон.

Перед сборкой проверьте на телефоне в браузере
`http://АДРЕС_КОМПЬЮТЕРА:3000/api/health`. Если страница не открывается,
проверьте Wi-Fi сеть и разрешите входящие подключения к TCP-порту 3000
в брандмауэре Windows.

Далее в PowerShell:

```powershell
cd frontend
npm install
npm run android:apk
```

APK создаётся по пути
`frontend/android/app/build/outputs/apk/debug/app-debug.apk`.
Перенесите его на телефон, откройте файл и разрешите установку для выбранного
приложения-файлового менеджера, если Android запросит это разрешение.

## 5. Запуск через Android Studio

```powershell
cd frontend
npm install
npm run android:sync
npm run android:open
```

В Android Studio дождитесь завершения Gradle Sync. Включите на телефоне
режим разработчика и USB debugging, подключите его кабелем, подтвердите
доверие компьютеру на телефоне и нажмите Run в Android Studio.

## 6. Проверка API

После запуска backend откройте `http://localhost:3000/api/health`.
Зарегистрируйте пользователя через экран приложения. Пароль должен быть
не короче 8 символов. После входа проверьте создание, изменение, завершение
и удаление задачи, а также создание категории.

## 7. Важные ограничения текущей сборки

- Для работы приложения на телефоне backend должен быть доступен по адресу,
  записанному в `VITE_API_URL` во время сборки. Компьютер и телефон должны
  иметь сетевую доступность друг к другу.
- Локальный HTTP подходит только для разработки в доверенной сети.
  Для публичного доступа нужен сервер с HTTPS.
- Нативные Firebase push-уведомления пока не настроены. Для них требуются
  Firebase-проект, Android-конфигурация и серверные секреты; установка APK
  сама по себе push не включает.
- Не добавляйте `.env`, ключи Firebase или service-account JSON в Git.

## 8. Частые проблемы

| Проблема | Что проверить |
|---|---|
| API не запускается с ошибкой JWT_SECRET | В корневом .env должен быть секрет длиной не менее 32 символов |
| На телефоне не загружаются задачи | VITE_API_URL должен содержать IPv4 компьютера, а не localhost; после изменения пересоберите APK |
| /api/health недоступен с телефона | Одна Wi-Fi сеть, Docker запущен, входящий TCP-порт 3000 разрешён в брандмауэре |
| Gradle не находит Java | Установите JDK 17 и настройте JAVA_HOME |
| После изменения frontend отображается старая версия | Выполните npm run android:sync и пересоберите/переустановите APK |
| Регистрация отклоняет пароль | Минимальная длина — 8 символов |

## 9. Git

Изменения этой доработки подготовлены в ветке
`feature/final-practice-completion`. Перед объединением с main проверьте
Pull Request и результаты сборки/проверки на своём компьютере.
