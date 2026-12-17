# TaskFlow — Android-приложение (Capacitor)

Эта ветка добавляет в проект возможность собрать **нативное Android-приложение**
через [Capacitor](https://capacitorjs.com): фронтенд (React + Vite) упаковывается
в WebView-обёртку, а API остаётся тем же Node.js/Express backend'ом.

## Что уже сделано в ветке

- В `frontend/` установлены `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`.
- Добавлен `frontend/capacitor.config.json` (appId: `com.taskflow.app`, appName: `TaskFlow`).
- Сгенерирован нативный Android-проект в `frontend/android/` (Gradle).
- В `AndroidManifest.xml` включён `android:usesCleartextTraffic="true"` —
  чтобы приложение могло обращаться к backend по `http://` в локальной сети.
- В `package.json` добавлены скрипты:
  - `npm run android:sync` — собрать фронтенд и синхронизировать его в Android-проект
  - `npm run android:open` — открыть проект в Android Studio
  - `npm run android:run` — собрать и запустить на подключённом телефоне/эмуляторе
  - `npm run android:apk` — собрать debug APK без Android Studio

## Шаг 0. Задай адрес своего backend

Приложение обращается к API по переменной окружения `VITE_API_URL` при сборке.
`localhost` внутри телефона — это сам телефон, поэтому нужен **IP компьютера
в локальной Wi-Fi сети**, например `http://192.168.1.50:3000`.

Узнай IP: Windows — `ipconfig` (IPv4 Address), Linux/macOS — `ip a` / `ifconfig`.

Создай `frontend/.env`:

```
VITE_API_URL=http://192.168.1.50:3000   # <-- твой IP
```

Backend CORS уже разрешает origin'ы из локальной сети (`192.168.*`, `10.*`, `172.16-31.*`),
плюс запросы из WebView идут без Origin-заголовка — отдельно настраивать ничего не нужно.
Достаточно поднять backend: `docker compose up --build` в корне репозитория.

## Шаг 1. Установи инструменты сборки (на компьютер)

1. **Node.js 20+** (уже нужен для проекта).
2. **JDK 17** — https://adoptium.net (Temurin 17).
3. **Android Studio** — https://developer.android.com/studio
   (при первом запуске поставь через SDK Manager: Android SDK Platform 34, Build-Tools, Emulator).

Для быстрой проверки достаточно пунктов 2–3; APK можно собирать и без Android Studio,
но с ней проще всего.

## Шаг 2. Вариант А — установить APK на телефон (самый простой путь)

Телефон и компьютер должны быть в одной Wi-Fi сети, backend должен быть запущен.

```bash
cd frontend
npm install
npm run android:apk
```

APK появится здесь:

```
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

Дальше:

1. Перегони файл на телефон (USB-кабель, Telegram «Saved Messages», Google Drive, любой способ).
2. На телефоне: **Настройки → Безопасность** — разреши установку из неизвестных
   источников для того приложения, через которое открываешь APK (обычно запрашивается само).
3. Открой APK и нажми «Установить».
4. Запусти TaskFlow — приложение работает, если backend доступен по указанному IP.

## Шаг 2. Вариант Б — запуск через Android Studio (удобно для разработки)

```bash
cd frontend
npm install
npm run android:sync
npm run android:open        # откроется Android Studio
```

1. Подключи телефон по USB и включи **Отладку по USB**:
   Настройки → О телефоне → тапни 7 раз «Номер сборки» →
   появляется «Для разработчиков» → включи «Отладка по USB».
   При подключении подтверди ключ RSA на экране телефона.
2. В Android Studio нажми зелёную стрелку **Run** — приложение установится и запустится на телефоне.

Альтернатива без Android Studio (нужен только `adb`, ставится вместе с SDK):

```bash
cd frontend
npm run android:run
```

## Частые проблемы

| Проблема | Решение |
|---|---|
| Приложение открывается, но данные не грузятся | Неверный `VITE_API_URL` (не тот IP / не после пересборки). Проверь: с браузера телефона открой `http://<IP>:3000/api/health` — должен быть `{"status":"ok"}` |
| Health не открывается с телефона | Брандмауэр Windows блокирует порт 3000 — создай правило inbound для порта 3000 (или временно отключи файрвол). Также убедись, что docker-контейнер запущен |
| Изменил код фронта — в приложении старая версия | После любых правок выполняй `npm run android:sync`, затем пересобирай/перезапускай |
| `gradlew` ругается на JAVA_HOME | Укажи путь к JDK 17: `set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17...` (Windows) или `export JAVA_HOME=...` |
| Телефон не виден в adb | Другой USB-кабель (не «только зарядка»), включена отладка по USB, подтверждён ключ на экране |

## Примечание про push-уведомления

Текущая логика напоминаний живёт на backend (check-and-push), Capacitor-обёртка
их не ломает. Если позже захочешь нативные push прямо на устройстве — добавляется
плагин `@capacitor/push-notifications` + Firebase Cloud Messaging, это отдельная задача.
