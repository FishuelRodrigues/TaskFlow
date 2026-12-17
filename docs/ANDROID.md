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

## Push-уведомления — статус

В текущем исходном коде нет установленного Capacitor Push Notifications
плагина, регистрации FCM-токена с Android-клиента и серверного отправителя
Firebase Admin. Существующее поле `users.device_token` само по себе не
обеспечивает доставку push.

Для полноценной реализации потребуются:
1. Firebase-проект и Android-приложение с package ID `com.taskflow.app`.
2. `google-services.json` из Firebase Console в
   `frontend/android/app/google-services.json` (не коммитить, если файл
   содержит проектную конфигурацию).
3. Firebase service account credentials в секретах backend-развёртывания.
4. Подключение Capacitor push-плагина, runtime-запрос разрешения Android 13+,
   сохранение FCM-токена на сервере и тест на физическом устройстве.
5. Серверный планировщик дедлайнов и защита от повторной отправки.

Пока эти шаги не выполнены, не следует считать push-уведомления рабочими.
Локальная debug-сборка и работа задач не требуют Firebase.
