# Архитектура монорепозитория WeatherPulse

## Структура
```
backend/      # Node/Express API (health, future proxy, AI server-side)
frontend/     # Планируемая директория фронтенда (пока код в корне)
docs/         # Документация
Firebase_prompt.md  # ТЗ Firebase и расширения
```

## Цели разделения
- Изоляция серверной логики (проксирование внешних API, безопасное хранение ключей)
- Возможность независимого деплоя (frontend -> static hosting / Capacitor, backend -> Node container/serverless)
- Упрощение тестирования: отдельно unit/e2e для фронта и API тесты для бэкенда

## Backend (первоначальная версия)
Express-приложение с минимальными эндпоинтами:
- `GET /health` — проверка доступности
- `GET /version` — версия сервиса
- `GET /api/ping` — заглушка

План расширения:
1. `/api/weather/:location` — прокси к Weather API c кэшированием.
2. `/api/ai/complete` — серверная обёртка для GPT-5.1-Codex (скрытие ключа).
3. Аутентификация (опционально) через Firebase Admin SDK для защищённых эндпоинтов.

## Миграция фронтенда
Этапы:
1. Скопировать `src/` в `frontend/src` и скорректировать относительные пути импорта.
2. Переместить `public/` в `frontend/public`.
3. Переместить конфиги: `vite.config.ts`, `tsconfig.json` и tailwind/postcss конфиги.
4. Создать `frontend/package.json` с зависимостями из корневого.
5. Корневой `package.json` преобразовать в менеджер workspaces:
```json
{
  "private": true,
  "workspaces": ["frontend", "backend"]
}
```
6. Обновить Capacitor: `capacitor.config.ts` -> `webDir: 'frontend/dist'`.

## CI/CD (будущее)
- Workflow build frontend (Vite build + Android/iOS packaging).
- Workflow build backend (Docker build & push / deploy serverless).

## Безопасность
- API ключи только в backend `.env`.
- Frontend получает данные через безопасные эндпоинты.

## Далее
Добавить инструменты мониторинга, тесты и кэширование в backend.
