# TaskFlow — Android-приложение

Android-клиент собран на Capacitor 6: React/Vite интерфейс запускается
в Android WebView, а данные загружаются с отдельного Node.js API.

## Требования

- Node.js 20 LTS.
- JDK 17.
- Android Studio и Android SDK Platform 34.
- Android-телефон и компьютер в одной Wi-Fi сети для локального тестирования.

## Настройка адреса API

В корне проекта запустите backend согласно `docs/RUN_GUIDE.md`.
Узнайте IPv4-адрес компьютера командой `ipconfig` (активный Wi-Fi адаптер).

Создайте `frontend/.env` на основе `frontend/.env.example` и задайте
адрес компьютера:

```ini
VITE_API_URL=http://192.168.1.50:3000
```

Замените пример IP на адрес своего компьютера. Не используйте localhost:
на телефоне он указывает на сам телефон.

До сборки откройте на телефоне
`http://192.168.1.50:3000/api/health`. Должен появиться JSON со статусом ok.
Если адрес недоступен, проверьте сеть и входящее правило брандмауэра Windows
для TCP-порта 3000.

## Firebase Cloud Messaging

В проекте добавлена базовая Android-интеграция FCM:

- Capacitor Push Notifications 6.
- Запрос разрешения на уведомления в Android 13+.
- Регистрация FCM-токена после входа и при запуске Android-приложения.
- Привязка и отвязка токена через авторизованные API-маршруты.
- Firebase Admin на backend и тестовая отправка уведомления самому себе.

### 1. Android Firebase-конфигурация

В Firebase Console зарегистрируйте Android-приложение с package ID
`com.taskflow.app` и положите скачанный файл сюда:

```text
frontend/android/app/google-services.json
```

Не переименовывайте файл. Он исключён из Git через `.gitignore`.

### 2. Секрет сервисного аккаунта для backend

В Firebase Console откройте Project settings → Service accounts →
Firebase Admin SDK → Generate new private key.

Переименуйте скачанный секретный JSON в
`firebase-service-account.json` и положите в корень проекта рядом
с `docker-compose.yml`:

```text
TaskFlow/
  docker-compose.yml
  firebase-service-account.json
```

Файл содержит приватный ключ. Не отправляйте его в чаты и не добавляйте
в GitHub. Он уже исключён из Git. В корневом `.env` оставьте:

```ini
FIREBASE_SERVICE_ACCOUNT_FILE=./firebase-service-account.json
```

Docker Compose передаёт файл контейнеру API только для чтения.

### 3. Установка зависимостей и запуск

В PowerShell из корня проекта:

```powershell
cd backend
npm install
cd ..\frontend
npm install
npm run android:sync
```

Затем из корня проекта пересоберите backend и запустите сервисы:

```powershell
cd ..
docker compose up --build -d
docker compose logs -f api
```

В логах backend должна появиться строка `Firebase Admin initialized`.
Если файл не найден или ключ не подходит, backend выведет предупреждение.

### 4. Установка и проверка на телефоне

Задайте в `frontend/.env` адрес API по Wi-Fi, как описано выше.
Соберите APK:

```powershell
cd frontend
npm run android:apk
```

Установите APK на физический Android-телефон, откройте TaskFlow,
войдите в аккаунт и разрешите отправку уведомлений.

После регистрации токена проверьте его наличие в базе у пользователя
(поле `users.device_token`). Затем отправьте авторизованный запрос:

```http
POST /api/auth/test-notification
Authorization: Bearer <JWT>
```

Успешный ответ содержит `success: true` и `messageId`.
Уведомление должно появиться на телефоне. Для проверки в фоне сверните
приложение; тестовый запрос можно повторить из API-клиента или Postman.

### 5. Что уже подключено и что ещё предстоит

Подключены получение FCM-токена, его сохранение на сервере и тестовая
отправка. Автоматические напоминания о дедлайнах (например, за сутки
или за час) пока не настроены: для них отдельно добавляется планировщик
и защита от повторных отправок.

Push следует считать проверенным только после успешного теста на
физическом Android-устройстве.

## Сборка APK (Windows PowerShell)

```powershell
cd frontend
npm install
npm run android:apk
```

Готовый debug APK:

```
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

Скопируйте APK на телефон, откройте его и подтвердите установку из источника,
который использует файловый менеджер. Затем запустите TaskFlow.

После каждого изменения frontend повторите `npm run android:apk`, чтобы
обновить web-ресурсы в APK.

## Запуск из Android Studio

```powershell
cd frontend
npm install
npm run android:sync
npm run android:open
```

Дождитесь Gradle Sync. Включите USB debugging на телефоне, подключите его
кабелем, подтвердите RSA-запрос и запустите конфигурацию app кнопкой Run.
