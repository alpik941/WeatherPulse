# WeatherPulse Monorepo

Монорепозиторий гибридного мобильного + веб приложения прогноза погоды (Ionic React 8 + React 19 + Capacitor 7) и Node.js (Express) backend‑прокси.

## Текущее состояние
Миграция фронтенда в `frontend/` завершена. Корневая директория `src/` удалена, статические файлы и сборочные конфиги перенесены. Capacitor настроен на `webDir: 'frontend/dist'`.

## Структура
```
backend/                # Express сервер (health, version, weather proxy с кэшем)
frontend/               # Весь фронтенд (Ionic React приложение)
  ├─ src/               # Исходный код (components, pages, hooks, services, contexts, i18n, styles, theme)
  ├─ public/            # Публичные ассеты (manifest, icons, листинговые изображения)
  ├─ vite.config.ts     # Конфигурация Vite (frontend)
  ├─ tailwind.config.js # Конфигурация Tailwind
  ├─ postcss.config.js  # PostCSS плагины
  ├─ tsconfig*.json      # TypeScript настройки фронта
docs/                   # Дополнительная архитектурная документация
Firebase_prompt.md      # ТЗ по глубокой Firebase/AI интеграции (с прогрессом)
capacitor.config.ts     # Конфигурация Capacitor (webDir -> frontend/dist)
```

## Установка зависимостей
В корне монорепо:
```cmd
npm install
```
Используются workspaces, поэтому зависимости для `frontend` и `backend` установятся автоматически.

## Запуск Backend
```cmd
npm run dev:backend
```
Эндпоинты:
- `GET /health` — статус
- `GET /version` — версия сервиса
- `GET /api/ping` — заглушка
- `GET /api/weather/:location` — прокси к WeatherAPI (нужен `WEATHER_API_KEY` в `.env`)

Пример `.env`:
```
PORT=4000
WEATHER_API_KEY=ВАШ_КЛЮЧ
```

## Запуск Frontend
```cmd
npm run dev:frontend
```
Откройте: http://localhost:5173 (порт Vite).

### Переменные окружения фронта
Создайте `frontend/.env.local`:
```
VITE_WEATHERAPI_KEY=ВАШ_КЛЮЧ
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
... остальные Firebase ключи ...
```

## Краткий итог миграции Workspaces (ЗАВЕРШЕНО)
1. Создан `frontend/package.json` с отдельными конфигами.
2. Код `src` и ассеты `public` перенесены в `frontend/`.
3. Конфиги сборки перемещены внутрь `frontend`.
4. Корневой `package.json` содержит workspaces: `["frontend", "backend"]`.
5. `capacitor.config.ts` обновлён (`webDir: 'frontend/dist'`).
6. Удалены старые корневые копии конфигов и директория `src/`.

Команды:
```cmd
npm run dev            # фронтенд
npm run dev:backend    # backend
npm run build          # билд фронта
npm run test.unit      # unit-тесты фронта
npm run test.e2e       # e2e тесты (Cypress)
```

## Weather Proxy Использование
Запрос с фронта (пример):
```ts
fetch(`http://localhost:4000/api/weather/London`)
  .then(r => r.json())
  .then(console.log);
```
Ответ:
```json
{"source":"api","location":"London","country":"United Kingdom","localtime":"2025-11-20 12:00","temp_c":7.3,"temp_f":45.1,...}
```

## AI (GPT‑5.1-Codex Preview)
Флаг в `.env.local` фронта:
```
VITE_AI_ENABLED=true
VITE_AI_MODEL=gpt-5_1-codex-preview
VITE_AI_ENDPOINT=https://api.example.com/v1/chat/completions
VITE_AI_API_KEY=SECRET
```
Сервис: `frontend/src/services/ai.ts`, хук: `frontend/src/hooks/useAICompletion.ts`.

## Тестирование
- Unit: `npm run test.unit`
- E2E: `npm run test.e2e`
- Backend: (план) jest + supertest

## Android сборка
Запуск из корня:
```cmd
android\run_build.bat
```
Скрипт ищет JDK 21 и собирает `assembleDebug` через Gradle.

## Отсутствующие ассеты Leaflet
В логе сборки отмечены отсутствующие изображения (`layers.png`, `marker-icon.png`). Добавьте их в `frontend/public/images` или скорректируйте пути в `frontend/src/index.css`.

## Лицензия
Внутренний проект (уточните лицензию при публичном релизе).

---
Последнее обновление документа после миграции в монорепо: выполнено.
