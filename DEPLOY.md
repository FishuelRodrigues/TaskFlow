# TaskFlow — DEPLOY

## Требования

- Git
- Docker Desktop с Docker Compose V2
- Node.js 20 LTS и npm
- Для Android: Android Studio, Android SDK Platform 34 и JDK 17

## 1. Получение проекта

```bash
git clone https://github.com/FishuelRodrigues/TaskFlow.git
cd TaskFlow
git checkout feature/final-practice-completion
```

## 2. Настройка backend

В PowerShell из корня проекта:

```powershell
Copy-Item backend/.env.example .env
```

Укажите в .env собственный JWT_SECRET длиной не менее 32 символов. Для Firebase положите JSON сервисного аккаунта в корень проекта под именем firebase-service-account.json и проверьте FIREBASE_SERVICE_ACCOUNT_FILE. Этот файл секретный: не добавляйте его в Git и не передавайте посторонним.

## 3. Запуск PostgreSQL и API

```bash
docker compose up --build
```

Проверка API: http://localhost:3000/api/health

Ожидаемый ответ:

```json
{
  "status": "ok",
  "service": "taskflow-api"
}
```

## 4. Запуск frontend

Во втором терминале:

```bash
cd frontend
```

Создайте настройки и установите зависимости:

```powershell
Copy-Item .env.example .env
npm install
```

В frontend/.env проверьте VITE_API_URL. Для Android укажите IPv4-адрес компьютера вместо localhost, например http://192.168.1.10:3000. Телефон и компьютер должны находиться в одной Wi-Fi сети.

Запустите frontend:

```bash
npm run dev
```

Откройте адрес Vite, показанный в терминале (обычно http://localhost:5173).

## 5. Сборка Android APK

Из каталога frontend:

```bash
npm run android:sync
npm run android:apk
```

APK создаётся по пути:

```text
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

Перенесите файл на Android-устройство и установите его.

## 6. Остановка

Из корня проекта:

```bash
docker compose down
```

Данные PostgreSQL сохраняются в именованном volume. Не используйте docker compose down -v, если требуется сохранить данные.

## Примечания

- Не коммитьте .env, Firebase service account JSON, токены и пароли.
- Если API недоступен с телефона, проверьте IP компьютера, брандмауэр Windows, CORS и порт 3000.
- Интеграция FCM подключена, но стабильный автоматический запрос разрешения и доставка push на Android требуют дополнительной проверки на физическом устройстве.
- Текущая целевая мобильная платформа — Android.
