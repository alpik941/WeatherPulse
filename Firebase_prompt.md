# 🌦️ Firebase Integration для приложения прогноза погоды
## Полное техническое задание

---

## 📋 ОПИСАНИЕ ПРОЕКТА

Мобильное приложение прогноза погоды на **React + TypeScript + Ionic + Capacitor**, требующее полной интеграции с экосистемой Firebase для создания современного, персонализированного пользовательского опыта.

**Актуальный стек (после миграции в монорепо, ноябрь 2025):**
- Frontend: React 19 + TypeScript (strict mode)
- UI Framework: Ionic Framework 8
- Styling: Tailwind CSS 4 + CSS variables темы
- Mobile: Capacitor 7
- Proxy Backend: Express (weather API кэш)
- Firebase: Authentication (частично внедрено), Firestore, Storage, FCM, Analytics, Hosting (план)

**Монорепо пути:** фронтенд код находится в `frontend/src/...` (ранее `src/`). Все ссылки в этом документе, если не обновлены, подразумевают префикс `frontend/`.

**Статус фаз (обновлено):**
- Phase 1 (Auth) — РЕАЛИЗОВАНО:
  - Контекст: `AuthContext`, `ProtectedRoute`, миграция локальных настроек.
  - UI формы: `LoginForm`, `SignUpForm`, `ForgotPasswordForm` + страницы `/login`, `/signup`, `/forgot-password`.
  - Методы: signInEmail, signInGoogle, signUpEmail, signOut, updateUserProfile.
  - Остаётся: Email verification UI, linkAnonymousAccount.
- Phase 2 (Firestore) — РЕАЛИЗОВАНО: CRUD, TTL очистка кэша, избранное, история поиска, notification settings, userSettings.
- Phase 3 (Storage) — РЕАЛИЗОВАНО:
  - Сервис: `uploadAvatar`, `deleteAvatar`, `getAvatarURL`, `uploadAvatarWithThumbnail` (генерация 150x150).
  - Фоновые изображения: `uploadBackground`, `deleteBackground`, `getBackgroundURL` для 5 типов погоды.
  - Хуки: `useAvatar` (кэш TTL 24ч), `useBackgrounds`.
  - ProfileSettings UI интегрирован.
- Phase 4 (Messaging/FCM) — РЕАЛИЗОВАНО:
  - Клиент: сервис `messaging.ts`, хук `useMessaging` (badge + toast + FCM токены).
  - Cloud Functions: полная логика `sendDailyForecast` (по расписанию), `sendSevereWeatherAlert` (триггер на weatherAlerts), `cleanupStaleTokens` (удаление старых >30d).
  - UI: badge непрочитанных в NavBar, toast уведомления (InAppNotifications).
  - Firestore: CRUD для fcmTokens, NotificationSettings.
- Phase 5 (Analytics) — РЕАЛИЗОВАНО:
  - Сервис `analytics.ts`: logEvent, setCurrentScreen, identifyUser, setUserProperties.
  - Хук `useAnalytics`: методы trackEvent, trackScreen, trackSearch, trackFavorite, trackSettingChange, trackAuth, trackError.
  - Типы: enum AnalyticsEvent (все события из промпта), интерфейс AnalyticsParams.
- Phase 6 (Hosting) — НЕ НАЧАТО.
- Security Rules — файл `firestore.rules` добавлен (требует ревью и деплоя).
- CI/CD — не настроено.

---

## 🎯 ТЕХНИЧЕСКОЕ ЗАДАНИЕ

### 1️⃣ FIREBASE AUTHENTICATION (Phase 1 — частично реализовано)

#### Требования:
- ✅ Многоканальная аутентификация:
  - Email/Password с верификацией email
  - Google OAuth 2.0
  - Анонимный вход с возможностью последующей привязки аккаунта
- ✅ Защищенные маршруты с проверкой авторизации
- ✅ Context API или Zustand для глобального состояния пользователя
- ✅ Функции: регистрация, вход, выход, восстановление пароля, обновление профиля
- ✅ Обработка ошибок на русском и английском языках
- ✅ Persisted authentication state между сессиями
- ✅ Автоматический refresh токенов

#### TypeScript интерфейсы:
```typescript
interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous: boolean;
  emailVerified: boolean;
  createdAt: Date;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (data: { displayName?: string; photoURL?: string }) => Promise<void>;
  linkAnonymousAccount: (email: string, password: string) => Promise<void>;
  sendEmailVerification: () => Promise<void>;
}
```

#### Реализовано:
- `frontend/src/contexts/AuthContext.tsx` — Context provider (инициализация, персистенция)
- `frontend/src/components/ProtectedRoute.tsx` — защита маршрутов

#### Остаётся реализовать (UI + расширения):
- `LoginForm.tsx` — форма входа (email/password + Google) ✅
- `SignUpForm.tsx` — регистрация с displayName ✅
- `ForgotPasswordForm.tsx` — восстановление пароля ✅
- `ProfileSettings.tsx` — обновление профиля, аватар (после Storage) ✅
- Связка анонимного аккаунта (`linkAnonymousAccount`)
- Email verification flow (UI + resend)

---

### 2️⃣ FIRESTORE DATABASE

#### Структура данных:

```typescript
// Коллекция: users/{userId}
interface UserSettings {
  userId: string;
  temperatureUnit: 'celsius' | 'fahrenheit';
  windSpeedUnit: 'kmh' | 'mph' | 'ms';
  pressureUnit: 'hPa' | 'mmHg' | 'inHg';
  timeFormat: '12h' | '24h';
  language: 'ru' | 'en';
  theme: 'light' | 'dark' | 'auto';
  notificationsEnabled: boolean;
  locationPermission: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Коллекция: users/{userId}/favoriteLocations
interface FavoriteLocation {
  id: string;
  cityName: string;
  country: string;
  countryCode: string;
  state?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  addedAt: Timestamp;
  order: number; // для сортировки
  isPrimary: boolean; // главная локация
}

// Коллекция: users/{userId}/searchHistory
interface SearchHistory {
  id: string;
  query: string;
  location: {
    cityName: string;
    country: string;
    coordinates: { lat: number; lon: number };
  };
  searchedAt: Timestamp;
}

// Коллекция: weatherCache (глобальная)
interface WeatherCache {
  locationKey: string; // "lat_lon" для уникальности
  data: {
    current: any;
    hourly: any[];
    daily: any[];
  };
  cachedAt: Timestamp;
  expiresAt: Timestamp;
  apiProvider: string; // OpenWeather, WeatherAPI, etc.
}

// Коллекция: users/{userId}/notifications
interface NotificationSettings {
  locationId: string;
  dailyForecast: {
    enabled: boolean;
    time: string; // HH:mm формат
  };
  severeWeather: {
    enabled: boolean;
    types: ('storm' | 'hurricane' | 'tornado' | 'flood')[];
  };
  temperatureAlert: {
    enabled: boolean;
    threshold: number; // изменение в градусах
  };
  precipitation: {
    enabled: boolean;
    advanceMinutes: number; // за сколько минут предупреждать
  };
}
```

#### Функционал:
- ✅ CRUD операции для всех коллекций
- ✅ Real-time подписки на избранные локации
- ✅ Автоматическая очистка старого кэша (TTL: 10 минут)
- ✅ Пагинация истории поиска (лимит: последние 20 запросов)
- ✅ Оптимистичные обновления UI
- ✅ Offline persistence через Firestore cache
- ✅ Batch операции для множественных обновлений
- ✅ Transactions для критичных операций

#### Индексы Firestore:
```javascript
// Требуемые составные индексы:
// 1. searchHistory: userId (asc) + searchedAt (desc)
// 2. favoriteLocations: userId (asc) + order (asc)
// 3. weatherCache: expiresAt (asc) для автоочистки
```

---

### 3️⃣ CLOUD STORAGE

#### Структура хранилища:
```
/users/{userId}/
  ├── avatar.jpg                    # Аватар пользователя
  ├── avatar_thumb.jpg              # Thumbnail 150x150
  └── custom-backgrounds/
      ├── sunny.jpg
      ├── rainy.jpg
      ├── cloudy.jpg
      ├── snowy.jpg
      └── night.jpg

/public/
  ├── weather-icons/
  │   ├── clear-day.svg
  │   ├── clear-night.svg
  │   ├── rain.svg
  │   ├── snow.svg
  │   ├── wind.svg
  │   └── ...
  └── default-backgrounds/
      ├── sunny.jpg
      ├── rainy.jpg
      └── ...
```

#### Требования:
- ✅ Загрузка аватара пользователя (max 5MB, JPEG/PNG/WEBP)
- ✅ Client-side компрессия изображений перед загрузкой (browser-image-compression)
- ✅ Progress bar для загрузки с процентами
- ✅ Автоматическая генерация thumbnail (150x150px)
- ✅ Управление правами доступа через Security Rules
- ✅ Кэширование URL изображений в localStorage
- ✅ Ленивая загрузка изображений с blur-up плейсхолдерами
- ✅ Удаление старых файлов при загрузке новых
- ✅ Поддержка drag-and-drop для загрузки

#### TypeScript интерфейсы:
```typescript
interface UploadProgress {
  bytesTransferred: number;
  totalBytes: number;
  percentage: number;
  state: 'running' | 'paused' | 'success' | 'error';
}

interface StorageService {
  uploadAvatar: (file: File, onProgress?: (progress: UploadProgress) => void) => Promise<string>;
  deleteAvatar: () => Promise<void>;
  uploadBackground: (file: File, weatherType: string) => Promise<string>;
  getAvatarURL: (userId: string) => Promise<string | null>;
  getBackgroundURL: (weatherType: string) => Promise<string>;
}
```

---

### 4️⃣ CLOUD MESSAGING (FCM)

#### План интеграции (добавлено):
1. Клиентская инициализация: сервис `messaging.ts` (реализовано) — запрос разрешений, получение токена, сохранение в `fcmTokens`.
2. Абстракция: хук `useMessaging` (реализовано) — методы `requestPermissionAndToken()`, `onMessage`, `forceRefresh`.
3. Связь с NotificationSettings: при изменении настроек обновлять подписки (Cloud Functions будут читать настройки).
4. Обработка входящих сообщений: регистрировать `onMessage` для web + Capacitor Push plugin для native; показывать rich уведомление (иконка погоды, deep link).
5. Deep linking: использовать query параметр или отдельный маршрут `/location/:id`.
6. Безопасность: правила Firestore ограничивают токены по userId; добавить Cloud Function для очистки неактивных токенов (lastUsed > 30 дней).
7. Тестирование: эмулятор Firebase + ручная отправка сообщения; проверить перезапрос токена после `messaging.getToken` ошибок.
8. Производительность: ленивый импорт Firebase Messaging и загрузка только после явного запроса разрешения.
9. Fallback: (реализовано) флаг отказа хранится в localStorage (`messaging_permission_denied`), в `Settings` показана кнопка включения.

#### Типы уведомлений:

```typescript
interface WeatherNotification {
  type: 'daily_forecast' | 'severe_weather' | 'temperature_alert' | 'precipitation_alert';
  title: string;
  body: string;
  icon?: string;
  image?: string;
  data: {
    locationId: string;
    cityName: string;
    weatherCondition: string;
    temperature?: number;
    severity?: 'low' | 'medium' | 'high' | 'extreme';
    deepLink?: string; // для навигации в приложении
  };
  timestamp: number;
}

interface FCMToken {
  token: string;
  userId: string;
  deviceType: 'web' | 'android' | 'ios';
  createdAt: Timestamp;
  lastUsed: Timestamp;
}
```

#### Функционал:
- ✅ Регистрация FCM токена при входе
- ✅ Автоматическое обновление токена при изменении
- ✅ Сохранение токенов в Firestore (поддержка нескольких устройств)
- ✅ Локальные и push уведомления
- ✅ Настройки уведомлений для каждой локации:
  - Ежедневный прогноз (время настраивается пользователем)
  - Штормовые предупреждения (автоматически)
  - Резкое изменение температуры (>10°C)
  - Осадки в ближайший час
- ✅ Интеграция с Capacitor Push Notifications
- ✅ Deep linking в конкретную локацию из уведомления
- ✅ Rich notifications с иконками погоды и фоновыми изображениями
- ✅ Группировка уведомлений по локациям
- ✅ Badge counter для непрочитанных уведомлений
- ✅ Звуковые и вибрационные оповещения

#### Capacitor плагины:
```bash
npm install @capacitor/push-notifications
npm install @capacitor/local-notifications
npm install @capacitor/haptics
```

#### Cloud Functions для отправки:
```typescript
// functions/src/index.ts
interface ScheduledNotification {
  userId: string;
  locationId: string;
  type: string;
  scheduledTime: string;
}

// Функция для ежедневных уведомлений (Cloud Scheduler)
export const sendDailyForecast = functions.pubsub
  .schedule('every 1 hours')
  .onRun(async (context) => {
    // Логика отправки
  });

// Функция для экстренных уведомлений (триггер на изменение данных)
export const sendSevereWeatherAlert = functions.firestore
  .document('weatherAlerts/{alertId}')
  .onCreate(async (snap, context) => {
    // Логика отправки
  });
```

---

### 5️⃣ FIREBASE ANALYTICS

#### События для отслеживания:

```typescript
enum AnalyticsEvent {
  // Поиск
  SEARCH_LOCATION = 'search_location',
  SEARCH_RESULT_CLICKED = 'search_result_clicked',
  SEARCH_NO_RESULTS = 'search_no_results',
  
  // Избранное
  ADD_TO_FAVORITES = 'add_to_favorites',
  REMOVE_FROM_FAVORITES = 'remove_from_favorites',
  REORDER_FAVORITES = 'reorder_favorites',
  SET_PRIMARY_LOCATION = 'set_primary_location',
  
  // Настройки
  CHANGE_TEMPERATURE_UNIT = 'change_temperature_unit',
  CHANGE_WIND_UNIT = 'change_wind_unit',
  CHANGE_THEME = 'change_theme',
  CHANGE_LANGUAGE = 'change_language',
  
  // Уведомления
  ENABLE_NOTIFICATIONS = 'enable_notifications',
  DISABLE_NOTIFICATIONS = 'disable_notifications',
  NOTIFICATION_OPENED = 'notification_opened',
  NOTIFICATION_DISMISSED = 'notification_dismissed',
  
  // Контент
  VIEW_DETAILED_FORECAST = 'view_detailed_forecast',
  VIEW_HOURLY_FORECAST = 'view_hourly_forecast',
  VIEW_WEEKLY_FORECAST = 'view_weekly_forecast',
  VIEW_WEATHER_MAP = 'view_weather_map',
  VIEW_RADAR = 'view_radar',
  SHARE_WEATHER = 'share_weather',
  
  // Авторизация
  SIGN_UP_METHOD = 'sign_up_method',
  SIGN_IN_METHOD = 'sign_in_method',
  SIGN_OUT = 'sign_out',
  LINK_ACCOUNT = 'link_account',
  
  // Ошибки
  API_ERROR = 'api_error',
  NETWORK_ERROR = 'network_error',
  LOCATION_PERMISSION_DENIED = 'location_permission_denied',
  
  // Производительность
  APP_OPEN = 'app_open',
  SCREEN_VIEW = 'screen_view',
  APP_BACKGROUND = 'app_background',
  APP_FOREGROUND = 'app_foreground',
}

interface AnalyticsParams {
  location_name?: string;
  location_id?: string;
  search_query?: string;
  unit_type?: string;
  auth_method?: 'google' | 'email' | 'anonymous';
  screen_name?: string;
  error_message?: string;
  error_code?: string;
  weather_condition?: string;
  temperature?: number;
  session_duration?: number;
}

interface AnalyticsService {
  logEvent: (event: AnalyticsEvent, params?: AnalyticsParams) => void;
  setUserProperties: (properties: Record<string, any>) => void;
  setUserId: (userId: string) => void;
  logScreenView: (screenName: string) => void;
  logError: (error: Error, context?: string) => void;
}
```

#### Метрики для отслеживания:
- **User Engagement:**
  - DAU (Daily Active Users)
  - MAU (Monthly Active Users)
  - Average session duration
  - Sessions per user
  - Screen flow analysis
  
- **Content:**
  - Популярные города (топ-20)
  - Наиболее просматриваемые типы прогнозов
  - Время взаимодействия с картами
  
- **Конверсия:**
  - Анонимный → Аутентифицированный (%)
  - Регистрация → Добавление избранных (%)
  - Установка → Включение уведомлений (%)
  
- **Retention:**
  - 1-day retention
  - 7-day retention
  - 30-day retention
  - Churn rate
  
- **Performance:**
  - App load time
  - API response time
  - Crash-free users (%)
  - Error rate по типам

#### Пользовательские сегменты:
- Активные пользователи (>5 сессий/неделю)
- Погодные энтузиасты (>10 избранных локаций)
- Путешественники (поиски в разных странах)
- Местные (1-2 постоянные локации)

---

### 6️⃣ FIREBASE HOSTING

#### Требования:
- ✅ Деплой production build веб-версии
- ✅ Кастомный домен с SSL (Let's Encrypt автоматически)
- ✅ Настройка rewrites для SPA (React Router)
- ✅ Headers для кэширования статики
- ✅ Compression (gzip/brotli)
- ✅ CDN кэширование для глобального доступа
- ✅ Предрендеринг для SEO (опционально, через prerender.io)
- ✅ Rollback к предыдущим версиям
- ✅ Preview channels для тестирования

#### firebase.json конфигурация:
```json
{
  "hosting": {
    "public": "dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000, immutable"
          }
        ]
      },
      {
        "source": "**/*.@(png|jpg|jpeg|gif|ico|svg|webp)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000, immutable"
          }
        ]
      },
      {
        "source": "**/*.@(woff|woff2|ttf|eot)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000, immutable"
          }
        ]
      },
      {
        "source": "/",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "no-cache, no-store, must-revalidate"
          }
        ]
      },
      {
        "source": "**",
        "headers": [
          {
            "key": "X-Content-Type-Options",
            "value": "nosniff"
          },
          {
            "key": "X-Frame-Options",
            "value": "DENY"
          },
          {
            "key": "X-XSS-Protection",
            "value": "1; mode=block"
          }
        ]
      }
    ],
    "cleanUrls": true,
    "trailingSlash": false
  }
}
```

#### CI/CD с GitHub Actions:
```yaml
name: Deploy to Firebase Hosting

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
```

---

## 🏗️ АРХИТЕКТУРНЫЕ ТРЕБОВАНИЯ

### Структура проекта:
```
src/
├── config/
│   ├── firebase.ts                    # Firebase инициализация
│   └── capacitor.ts                   # Capacitor конфигурация
│
├── contexts/
│   ├── AuthContext.tsx                # Authentication context
│   └── ThemeContext.tsx               # Theme context
│
├── services/
│   ├── auth.service.ts                # Authentication методы
│   ├── firestore.service.ts           # Firestore CRUD операции
│   ├── storage.service.ts             # Cloud Storage методы
│   ├── fcm.service.ts                 # Push notifications
│   ├── analytics.service.ts           # Analytics tracking
│   └── weather.service.ts             # Weather API + caching
│
├── hooks/
│   ├── useAuth.ts                     # Authentication hook
│   ├── useFavorites.ts                # Favorites management
│   ├── useSearchHistory.ts            # Search history
│   ├── useWeatherCache.ts             # Cache management
│   ├── useNotifications.ts            # FCM notifications
│   ├── useUserSettings.ts             # User settings
│   └── useGeolocation.ts              # Capacitor Geolocation
│
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── SignUpForm.tsx
│   │   ├── ForgotPasswordForm.tsx
│   │   └── ProfileSettings.tsx
│   │
│   ├── weather/
│   │   ├── CurrentWeather.tsx
│   │   ├── HourlyForecast.tsx
│   │   ├── DailyForecast.tsx
│   │   └── WeatherDetails.tsx
│   │
│   ├── locations/
│   │   ├── LocationSearch.tsx
│   │   ├── FavoritesList.tsx
│   │   └── LocationCard.tsx
│   │
│   └── common/
│       ├── ProtectedRoute.tsx
│       ├── LoadingSpinner.tsx
│       ├── ErrorBoundary.tsx
│       └── EmptyState.tsx
│
├── pages/
│   ├── HomePage.tsx
│   ├── SearchPage.tsx
│   ├── FavoritesPage.tsx
│   ├── SettingsPage.tsx
│   ├── LoginPage.tsx
│   └── ProfilePage.tsx
│
├── types/
│   ├── firebase.types.ts              # Firebase interfaces
│   ├── weather.types.ts               # Weather data interfaces
│   └── user.types.ts                  # User data interfaces
│
├── utils/
│   ├── firebase.utils.ts              # Helper functions
│   ├── weather.utils.ts               # Weather formatters
│   ├── date.utils.ts                  # Date/time utilities
│   └── validation.utils.ts            # Form validation
│
└── constants/
    ├── analytics.constants.ts         # Analytics events
    ├── weather.constants.ts           # Weather conditions
    └── error.constants.ts             # Error messages
```

---

## 🔐 FIREBASE SECURITY RULES

### Firestore Security Rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    // User settings
    match /users/{userId} {
      allow read: if isOwner(userId);
      allow write: if isOwner(userId) && 
                      request.resource.data.userId == userId;
    }
    
    // Favorite locations
    match /users/{userId}/favoriteLocations/{locationId} {
      allow read: if isOwner(userId);
      allow create: if isOwner(userId) && 
                       request.resource.data.addedAt == request.time;
      allow update, delete: if isOwner(userId);
    }
    
    // Search history
    match /users/{userId}/searchHistory/{searchId} {
      allow read: if isOwner(userId);
      allow create: if isOwner(userId) && 
                       request.resource.data.searchedAt == request.time;
      allow delete: if isOwner(userId);
      allow list: if isOwner(userId) && 
                     request.query.limit <= 20;
    }
    
    // Weather cache (read-only for users)
    match /weatherCache/{locationKey} {
      allow read: if isAuthenticated();
      allow write: if false; // Только через Cloud Functions
    }
    
    // Notification settings
    match /users/{userId}/notifications/{locationId} {
      allow read, write: if isOwner(userId);
    }
  }
}
```

### Storage Security Rules:
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // User avatars
    match /users/{userId}/avatar.{ext} {
      allow read: if true;
      allow write: if request.auth != null && 
                      request.auth.uid == userId &&
                      request.resource.size < 5 * 1024 * 1024 &&
                      request.resource.contentType.matches('image/.*');
    }
    
    match /users/{userId}/avatar_thumb.{ext} {
      allow read: if true;
      allow write: if request.auth != null && 
                      request.auth.uid == userId;
    }
    
    // Custom backgrounds
    match /users/{userId}/custom-backgrounds/{filename} {
      allow read: if request.auth != null && 
                     request.auth.uid == userId;
      allow write: if request.auth != null && 
                      request.auth.uid == userId &&
                      request.resource.size < 5 * 1024 * 1024 &&
                      request.resource.contentType.matches('image/.*');
    }
    
    // Public assets (read-only)
    match /public/{allPaths=**} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

---

## 📱 CAPACITOR ИНТЕГРАЦИЯ

### Необходимые плагины:
```bash
# Core plugins
npm install @capacitor/core
npm install @capacitor/cli --save-dev

# Feature plugins
npm install @capacitor/push-notifications
npm install @capacitor/local-notifications
npm install @capacitor/geolocation
npm install @capacitor/network
npm install @capacitor/haptics
npm install @capacitor/status-bar
npm install @capacitor/splash-screen
npm install @capacitor/app
```

### capacitor.config.ts:
```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yourcompany.weatherapp',
  appName: 'Weather Forecast',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#488AFF',
      sound: 'beep.wav'
    },
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#1E40AF',
      androidScaleType: 'CENTER_CROP',
      showSpinner: true,
      spinnerColor: '#ffffff'
    }
  }
};

export default config;
```

### Сервис для Capacitor:
```typescript
// services/capacitor.service.ts
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Geolocation } from '@capacitor/geolocation';
import { Network } from '@capacitor/network';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

export class CapacitorService {
  static isNative = Capacitor.isNativePlatform();
  static platform = Capacitor.getPlatform();
  
  // Push Notifications
  static async requestPermissions() {
    const result = await PushNotifications.requestPermissions();
    return result.receive === 'granted';
  }
  
  static async registerNotifications() {
    await PushNotifications.register();
  }
  
  // Geolocation
  static async getCurrentPosition() {
    const coordinates = await Geolocation.getCurrentPosition();
    return {
      lat: coordinates.coords.latitude,
      lon: coordinates.coords.longitude
    };
  }
  
  // Network status
  static async getNetworkStatus() {
    return await Network.getStatus();
  }
  
  // Haptic feedback
  static async vibrate() {
    await Haptics.impact({ style: ImpactStyle.Medium });
  }
}
```

---

## 🎨 UI/UX ТРЕБОВАНИЯ

### Ionic Components:
- `IonApp`, `IonPage`, `IonHeader`, `IonContent`, `IonFooter`
- `IonTabs`, `IonTabBar`, `IonTabButton`
- `IonCard`, `IonCardHeader`, `IonCardContent`
- `IonList`, `IonItem`, `IonLabel`
- `IonButton`, `IonIcon`, `IonInput`
- `IonModal`, `IonAlert`, `IonToast`
- `IonRefresher`, `IonInfiniteScroll`
- `IonSearchbar`, `IonSegment`
- `IonGrid`, `IonRow`, `IonCol`

### Tailwind Styling:
- Адаптивный дизайн (mobile-first подход)
- Темная и светлая темы (dark: модификаторы)
- Кастомные цвета в tailwind.config.js
- Анимации: transitions, transforms, opacity
- Градиенты для фонов погоды

### Дизайн требования:
- ✅ Material Design / iOS нативный стиль (автоматически через Ionic)
- ✅ Smooth animations (60 FPS)
- ✅ Pull-to-refresh для обновления данных
- ✅ Swipe gestures для навигации
- ✅ Skeleton screens для loading states
- ✅ Empty states с иллюстрациями
- ✅ Error states с понятными сообщениями и действиями
- ✅ Toast notifications для feedback
- ✅ Bottom sheets для дополнительной информации
- ✅ Haptic feedback для действий (на мобильных)

### Accessibility (A11y):
- ✅ ARIA labels для всех интерактивных элементов
- ✅ Keyboard navigation (Tab, Enter, Escape)
- ✅ Screen reader support
- ✅ Достаточный цветовой контраст (WCAG AA)
- ✅ Focus indicators для keyboard users
- ✅ Alt text для всех изображений
- ✅ Semantic HTML5 elements

---

## 🚀 IMPLEMENTATION PLAN

### Phase 1: Базовая настройка (Week 1)
1. **Firebase инициализация**
   - Создать проект в Firebase Console
   - Установить Firebase SDK и зависимости
   - Настроить конфигурацию для web/iOS/Android
   - Создать `firebase.ts` с инициализацией всех сервисов

2. **Authentication базовый**
   - Реализовать AuthContext и AuthProvider
   - Создать формы Login, SignUp, ForgotPassword
   - Настроить Email/Password authentication
   - Добавить Google OAuth
   - Реализовать анонимный вход

3. **Routing и защищенные маршруты**
   - Настроить React Router
   - Создать ProtectedRoute HOC
   - Реализовать навигацию между страницами

### ✔️ Phase 1 Выполнено (Статус)
- Инициализация Firebase: файл `src/config/firebase.ts` (Auth, Firestore, Storage, offline persistence, guarded Analytics) добавлен.
- Добавлены зависимости: `firebase`, `browser-image-compression` в `package.json`.
- Пример окружения: `.env.example` создан с ключами `VITE_FIREBASE_*`.
- AuthContext: файл `src/contexts/AuthContext.tsx` реализует Email, Google, Anonymous вход, обновление профиля, обработку ошибок.
- ProtectedRoute: компонент `src/components/ProtectedRoute.tsx` для защиты маршрутов (React Router v5 API).
- AI интеграция (отдельно) добавлена ранее и не влияет на базовую фазу.

Следующие шаги: перейти к Phase 2 (Firestore интеграция) — создать сервисы для User Settings, Favorite Locations, Search History, Weather Cache и соответствующие хуки.


### Phase 2: Firestore интеграция (Week 2)
1. **User Settings**
   - Создать коллекцию users
   - CRUD операции для настроек
   - Синхронизация с локальным state
   - Реализовать useUserSettings hook

2. **Favorite Locations**
   - CRUD для избранных локаций
   - Real-time подписки
   - Drag-and-drop для переупорядочивания
   - useFavorites hook

3. **Search History**
   - Сохранение истории поиска
   - Автоочистка старых записей
   - useSearchHistory hook

4. **Weather Cache**
   - Глобальное кэширование погоды
   - TTL механизм
   - useWeatherCache hook

### Phase 3: Storage и Media (Week 3)
1. **Avatar Upload**
   - Компонент для загрузки аватара
   - Image compression на клиенте
   - Progress indicator
   - Thumbnail generation

2. **Custom Backgrounds**
   - Загрузка фоновых изображений
   - Привязка к типам погоды
   - Lazy loading с placeholders

3. **Security Rules**
   - Настроить Storage Security Rules
   - Тестирование доступа

### Phase 4: Push Notifications (Week 4)
1. **FCM Setup**
   - Установить Capacitor Push Notifications
   - Регистрация FCM токенов
   - Сохранение токенов в Firestore

2. **Local Notifications**
   - Настроить Local Notifications
   - Создать notification service
   - useNotifications hook

3. **Cloud Functions**
   - Создать functions для отправки уведомлений
   - Scheduled functions для ежедневного прогноза
   - Triggers для экстренных оповещений

4. **Notification Settings**
   - UI для настройки уведомлений
   - Управление по локациям
   - Time picker для ежедневного прогноза

### Phase 5: Analytics и Optimization (Week 5)
1. **Analytics Implementation**
   - Настроить Firebase Analytics
   - Создать analytics service
   - Интегрировать события во все компоненты
   - Dashboard для мониторинга

2. **Performance Optimization**
   - Code splitting
   - Lazy loading компонентов
   - Memoization (useMemo, useCallback)
   - Virtual scrolling для длинных списков
   - Image optimization

3. **Error Handling**
   - Error Boundary компоненты
   - Централизованная обработка ошибок
   - User-friendly error messages
   - Error logging в Analytics

### Phase 6: Testing и Deploy (Week 6)
1. **Testing**
   - Unit tests (Jest + React Testing Library)
   - Integration tests для Firebase сервисов
   - E2E tests (Cypress)
   - Security Rules testing

2. **Firebase Hosting**
   - Настроить firebase.json
   - GitHub Actions CI/CD
   - Preview channels
   - Custom domain setup

3. **Mobile Build**
   - Build для Android (APK/AAB)
   - Build для iOS (IPA)
   - Тестирование на устройствах
   - Подготовка к публикации в сторах

---

## 📚 CODE EXAMPLES

### 1. Firebase Configuration

```typescript
// config/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';
import { getMessaging, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

// Enable offline persistence
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
    console.warn('Multiple tabs open, persistence can only be enabled in one tab at a time.');
  } else if (err.code === 'unimplemented') {
    console.warn('The current browser does not support persistence.');
  }
});

// Initialize messaging (only on supported platforms)
export const getMessagingInstance = async () => {
  if (await isSupported()) {
    return getMessaging(app);
  }
  return null;
};
```

### 2. Auth Context

```typescript
// contexts/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously,
  linkWithCredential,
  EmailAuthProvider,
  onAuthStateChanged
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { AnalyticsService } from '../services/analytics.service';

interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous: boolean;
  emailVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (data: { displayName?: string; photoURL?: string }) => Promise<void>;
  linkAnonymousAccount: (email: string, password: string) => Promise<void>;
  signInAnonymous: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
          isAnonymous: firebaseUser.isAnonymous,
          emailVerified: firebaseUser.emailVerified
        });
        AnalyticsService.setUserId(firebaseUser.uid);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    try {
      setError(null);
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      AnalyticsService.logEvent('sign_in_method', { auth_method: 'google' });
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      setError(null);
      await signInWithEmailAndPassword(auth, email, password);
      AnalyticsService.logEvent('sign_in_method', { auth_method: 'email' });
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const signUp = async (email: string, password: string, displayName?: string) => {
    try {
      setError(null);
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName && result.user) {
        await updateProfile(result.user, { displayName });
      }
      AnalyticsService.logEvent('sign_up_method', { auth_method: 'email' });
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const signInAnonymous = async () => {
    try {
      setError(null);
      await signInAnonymously(auth);
      AnalyticsService.logEvent('sign_in_method', { auth_method: 'anonymous' });
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const linkAnonymousAccount = async (email: string, password: string) => {
    try {
      setError(null);
      if (!auth.currentUser || !auth.currentUser.isAnonymous) {
        throw new Error('No anonymous user to link');
      }
      const credential = EmailAuthProvider.credential(email, password);
      await linkWithCredential(auth.currentUser, credential);
      AnalyticsService.logEvent('link_account', { auth_method: 'email' });
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const signOut = async () => {
    try {
      setError(null);
      await firebaseSignOut(auth);
      AnalyticsService.logEvent('sign_out', {});
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      setError(null);
      await sendPasswordResetEmail(auth, email);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const updateUserProfile = async (data: { displayName?: string; photoURL?: string }) => {
    try {
      setError(null);
      if (!auth.currentUser) throw new Error('No user logged in');
      await updateProfile(auth.currentUser, data);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const clearError = () => setError(null);

  const value: AuthContextType = {
    user,
    loading,
    error,
    signInWithGoogle,
    signInWithEmail,
    signUp,
    signOut,
    resetPassword,
    updateUserProfile,
    linkAnonymousAccount,
    signInAnonymous,
    clearError
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
```

### 3. Firestore Service

```typescript
// services/firestore.service.ts
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { db } from '../config/firebase';
import type {
  UserSettings,
  FavoriteLocation,
  SearchHistory,
  WeatherCache
} from '../types/firebase.types';

export class FirestoreService {
  // User Settings
  static async getUserSettings(userId: string): Promise<UserSettings | null> {
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() as UserSettings : null;
  }

  static async createUserSettings(userId: string, settings: Partial<UserSettings>): Promise<void> {
    const docRef = doc(db, 'users', userId);
    await setDoc(docRef, {
      userId,
      temperatureUnit: 'celsius',
      windSpeedUnit: 'kmh',
      pressureUnit: 'hPa',
      timeFormat: '24h',
      language: 'en',
      theme: 'auto',
      notificationsEnabled: false,
      locationPermission: false,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      ...settings
    });
  }

  static async updateUserSettings(userId: string, settings: Partial<UserSettings>): Promise<void> {
    const docRef = doc(db, 'users', userId);
    await updateDoc(docRef, {
      ...settings,
      updatedAt: Timestamp.now()
    });
  }

  // Favorite Locations
  static async getFavoriteLocations(userId: string): Promise<FavoriteLocation[]> {
    const q = query(
      collection(db, 'users', userId, 'favoriteLocations'),
      orderBy('order', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FavoriteLocation));
  }

  static subscribeFavoriteLocations(
    userId: string,
    callback: (locations: FavoriteLocation[]) => void
  ) {
    const q = query(
      collection(db, 'users', userId, 'favoriteLocations'),
      orderBy('order', 'asc')
    );
    return onSnapshot(q, (snapshot) => {
      const locations = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as FavoriteLocation));
      callback(locations);
    });
  }

  static async addFavoriteLocation(
    userId: string,
    location: Omit<FavoriteLocation, 'id' | 'addedAt' | 'order'>
  ): Promise<void> {
    const favorites = await this.getFavoriteLocations(userId);
    const maxOrder = favorites.reduce((max, loc) => Math.max(max, loc.order), -1);
    
    const docRef = doc(collection(db, 'users', userId, 'favoriteLocations'));
    await setDoc(docRef, {
      ...location,
      addedAt: Timestamp.now(),
      order: maxOrder + 1,
      isPrimary: favorites.length === 0
    });
  }

  static async removeFavoriteLocation(userId: string, locationId: string): Promise<void> {
    const docRef = doc(db, 'users', userId, 'favoriteLocations', locationId);
    await deleteDoc(docRef);
  }

  static async reorderFavorites(userId: string, locations: FavoriteLocation[]): Promise<void> {
    const batch = writeBatch(db);
    locations.forEach((location, index) => {
      const docRef = doc(db, 'users', userId, 'favoriteLocations', location.id);
      batch.update(docRef, { order: index });
    });
    await batch.commit();
  }

  // Search History
  static async getSearchHistory(userId: string): Promise<SearchHistory[]> {
    const q = query(
      collection(db, 'users', userId, 'searchHistory'),
      orderBy('searchedAt', 'desc'),
      limit(20)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SearchHistory));
  }

  static async addSearchHistory(
    userId: string,
    search: Omit<SearchHistory, 'id' | 'searchedAt'>
  ): Promise<void> {
    const docRef = doc(collection(db, 'users', userId, 'searchHistory'));
    await setDoc(docRef, {
      ...search,
      searchedAt: Timestamp.now()
    });
  }

  static async clearSearchHistory(userId: string): Promise<void> {
    const q = query(collection(db, 'users', userId, 'searchHistory'));
    const snapshot = await getDocs(q);
    const batch = writeBatch(db);
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
  }

  // Weather Cache
  static async getWeatherCache(locationKey: string): Promise<WeatherCache | null> {
    const docRef = doc(db, 'weatherCache', locationKey);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) return null;
    
    const cache = docSnap.data() as WeatherCache;
    const now = Timestamp.now();
    
    // Check if cache expired
    if (cache.expiresAt.toMillis() < now.toMillis()) {
      await deleteDoc(docRef);
      return null;
    }
    
    return cache;
  }

  static async setWeatherCache(
    locationKey: string,
    data: any,
    ttlMinutes: number = 10
  ): Promise<void> {
    const now = Timestamp.now();
    const expiresAt = Timestamp.fromMillis(now.toMillis() + ttlMinutes * 60 * 1000);
    
    const docRef = doc(db, 'weatherCache', locationKey);
    await setDoc(docRef, {
      locationKey,
      data,
      cachedAt: now,
      expiresAt,
      apiProvider: 'OpenWeather'
    });
  }
}
```

### 4. Storage Service

```typescript
// services/storage.service.ts
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  UploadTask
} from 'firebase/storage';
import { storage } from '../config/firebase';
import imageCompression from 'browser-image-compression';

export interface UploadProgress {
  bytesTransferred: number;
  totalBytes: number;
  percentage: number;
  state: 'running' | 'paused' | 'success' | 'error';
}

export class StorageService {
  // Compress image before upload
  private static async compressImage(file: File): Promise<File> {
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true
    };
    
    try {
      return await imageCompression(file, options);
    } catch (error) {
      console.error('Image compression failed:', error);
      return file;
    }
  }

  // Generate thumbnail
  private static async generateThumbnail(file: File): Promise<File> {
    const options = {
      maxSizeMB: 0.1,
      maxWidthOrHeight: 150,
      useWebWorker: true
    };
    
    return await imageCompression(file, options);
  }

  // Upload avatar
  static async uploadAvatar(
    userId: string,
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<string> {
    // Compress original
    const compressedFile = await this.compressImage(file);
    
    // Upload main avatar
    const avatarRef = ref(storage, `users/${userId}/avatar.jpg`);
    const uploadTask = uploadBytesResumable(avatarRef, compressedFile);
    
    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          if (onProgress) {
            onProgress({
              bytesTransferred: snapshot.bytesTransferred,
              totalBytes: snapshot.totalBytes,
              percentage: (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
              state: snapshot.state as any
            });
          }
        },
        (error) => reject(error),
        async () => {
          // Generate and upload thumbnail
          const thumbnail = await this.generateThumbnail(file);
          const thumbnailRef = ref(storage, `users/${userId}/avatar_thumb.jpg`);
          await uploadBytesResumable(thumbnailRef, thumbnail);
          
          // Get download URL
          const downloadURL = await getDownloadURL(avatarRef);
          resolve(downloadURL);
        }
      );
    });
  }

  // Delete avatar
  static async deleteAvatar(userId: string): Promise<void> {
    const avatarRef = ref(storage, `users/${userId}/avatar.jpg`);
    const thumbnailRef = ref(storage, `users/${userId}/avatar_thumb.jpg`);
    
    try {
      await deleteObject(avatarRef);
      await deleteObject(thumbnailRef);
    } catch (error: any) {
      if (error.code !== 'storage/object-not-found') {
        throw error;
      }
    }
  }

  // Get avatar URL
  static async getAvatarURL(userId: string): Promise<string | null> {
    try {
      const avatarRef = ref(storage, `users/${userId}/avatar.jpg`);
      return await getDownloadURL(avatarRef);
    } catch (error: any) {
      if (error.code === 'storage/object-not-found') {
        return null;
      }
      throw error;
    }
  }

  // Upload custom background
  static async uploadBackground(
    userId: string,
    file: File,
    weatherType: string
  ): Promise<string> {
    const compressedFile = await this.compressImage(file);
    const bgRef = ref(storage, `users/${userId}/custom-backgrounds/${weatherType}.jpg`);
    
    await uploadBytesResumable(bgRef, compressedFile);
    return await getDownloadURL(bgRef);
  }

  // Get background URL
  static async getBackgroundURL(userId: string, weatherType: string): Promise<string> {
    try {
      const bgRef = ref(storage, `users/${userId}/custom-backgrounds/${weatherType}.jpg`);
      return await getDownloadURL(bgRef);
    } catch (error) {
      // Fallback to public default
      const defaultRef = ref(storage, `public/default-backgrounds/${weatherType}.jpg`);
      return await getDownloadURL(defaultRef);
    }
  }
}
```

---

## ✅ DELIVERABLES

### 1. Исходный код
- ✅ Полностью настроенный Firebase проект
- ✅ TypeScript сервисы для всех Firebase модулей
- ✅ React компоненты для Auth UI
- ✅ Custom hooks для работы с данными
- ✅ Capacitor интеграция для мобильных платформ

### 2. Конфигурация
- ✅ firebase.json для Hosting
- ✅ Security Rules для Firestore
- ✅ Security Rules для Storage
- ✅ FCM configuration для web/mobile
- ✅ GitHub Actions CI/CD workflow

### 3. Документация
- ✅ README.md с инструкциями по установке
- ✅ API документация для всех сервисов
- ✅ Руководство по деплою
- ✅ Troubleshooting guide
- ✅ Architecture diagram

### 4. Тестирование
- ✅ Unit tests для сервисов
- ✅ Integration tests для Firebase
- ✅ E2E tests для критичных flow
- ✅ Security Rules tests

---

## 🎯 SUCCESS CRITERIA

### Функциональные требования:
- ✅ Пользователь может зарегистрироваться/войти через Email, Google или анонимно
- ✅ Пользователь может добавлять/удалять избранные локации
- ✅ Настройки пользователя синхронизируются между устройствами
- ✅ Push-уведомления приходят вовремя и работают корректно
- ✅ Приложение работает offline с кэшированными данными
- ✅ Аватары загружаются и отображаются корректно

### Нефункциональные требования:
- ✅ Время загрузки первого экрана < 3 секунд
- ✅ Time to Interactive < 5 секунд
- ✅ Lighthouse Score > 90 (Performance, Accessibility, Best Practices)
- ✅ Zero critical security vulnerabilities
- ✅ 99.9% uptime для Firebase сервисов
- ✅ Crash-free rate > 99%

### Безопасность:
- ✅ Все данные пользователя защищены Security Rules
- ✅ Нет утечек конфиденциальной информации
- ✅ HTTPS везде
- ✅ Proper authentication на всех защищенных endpoints

---

## 📞 SUPPORT & RESOURCES

### Firebase Documentation:
- Authentication: https://firebase.google.com/docs/auth
- Firestore: https://firebase.google.com/docs/firestore
- Storage: https://firebase.google.com/docs/storage
- Cloud Messaging: https://firebase.google.com/docs/cloud-messaging
- Analytics: https://firebase.google.com/docs/analytics
- Hosting: https://firebase.google.com/docs/hosting

### Community:
- Firebase Discord: https://discord.gg/firebase
- Stack Overflow: Tag `firebase`
- GitHub Discussions: firebase/firebase-js-sdk

### Tools:
- Firebase Console: https://console.firebase.google.com
- Firebase CLI: `npm install -g firebase-tools`
- Firebase Emulator Suite для локальной разработки

---

## 🚨 CRITICAL NOTES

1. **Никогда не коммитьте Firebase credentials в Git**
   - Используйте .env файлы
   - Добавьте .env в .gitignore
   - Используйте environment variables в CI/CD

2. **Security Rules - обязательны!**
   - Никогда не оставляйте open rules в production
   - Тестируйте rules перед deploy
   - Регулярно проверяйте логи доступа

3. **Quotas и Billing**
   - Мониторьте Firebase Usage в консоли
   - Настройте billing alerts
   - Оптимизируйте читы/записи в Firestore

4. **Performance**
   - Используйте indexes для всех queries
   - Кэшируйте данные локально
   - Минимизируйте real-time listeners

5. **Testing**
   - Используйте Firebase Emulator для локальной разработки
   - Не тестируйте на production database
   - Automated tests для всех critical paths

---

**Приоритет:** 🔴 HIGH  
**Срок:** 6 недель  
**Команда:** 1-2 fullstack разработчика  

Создай профессиональную, production-ready реализацию всех указанных модулей с best practices, comprehensive error handling, полной TypeScript типизацией и подробной документацией кода.

---

## 🤖 GPT-5.1-Codex (Preview) Integration (AI Assist Module)

### Цель
Добавить опциональный модуль интеллектуальных подсказок (код/текстовые объяснения, генерация аналитики погоды) с использованием модели **GPT-5.1-Codex (Preview)**. Модуль должен быть изолирован, безопасно отключаем и использовать feature flag.

### Переменные окружения (.env.local)
```
VITE_AI_ENABLED=true              # включает использование AI во всех клиентах
VITE_AI_MODEL=gpt-5_1-codex-preview
VITE_AI_ENDPOINT=https://api.example.com/v1/chat/completions   # ваш прокси/провайдер
VITE_AI_API_KEY=REPLACE_WITH_SECRET_KEY                        # НЕ коммитить
```
Если `VITE_AI_ENABLED` не равен `true`, UI скрывает все AI-функции.

### Архитектура
```
src/
  services/
    ai.ts           # сервис обращений к модели
  hooks/
    useAICompletion.ts  # React Query хук
  components/
    AIHint.tsx (планируемый) # отображение ответа модели
```

### Сервис (уже добавлен: `src/services/ai.ts`)
- Проверка feature flag `VITE_AI_ENABLED`
- Унифицированная функция `getAICompletion(messages, opts)`
- Таймаут 15s, формат ошибок аналогичен `weather.ts`
- Автоматический выбор модели из `VITE_AI_MODEL`

### Хук (уже добавлен: `src/hooks/useAICompletion.ts`)
- Query key включает модель и хэш сообщений
- `staleTime` 5 минут (чтобы не повторять одинаковый запрос)
- Отключается, если AI выключен или `enabled=false` в параметрах

### Пример использования в компоненте
```tsx
import { useAICompletion } from '@/hooks/useAICompletion';

export function AIHint({ prompt }: { prompt: string }) {
  const { data, isLoading, error } = useAICompletion({
    messages: [
      { role: 'system', content: 'Ты эксперт по погоде. Отвечай кратко.' },
      { role: 'user', content: prompt }
    ]
  });

  if (error) return <div>AI недоступен</div>;
  if (isLoading) return <div>Генерация…</div>;
  return <div>{data}</div>;
}
```

### UI Guidelines
- Показывать иконку ⚡ или «AI» badge рядом с интерактивом
- Индикатор состояния: «Генерация…», затем контент
- Кнопка «Повторить» (re-run) и «Скопировать» результат
- Fallback: если ошибка — не ломать основную логику, просто скрыть блок

### Лимиты и Безопасность
- Все запросы проходят через прокси (рекомендуется) — не экспонировать длинный API ключ в браузере
- Добавить rate limiting на серверной стороне (например, 30 req/час на пользователя)
- Логировать время ответа и объем токенов в Analytics (событие `ai_completion`)

### Analytics события (добавить в список при необходимости)
```
AI_COMPLETION_REQUEST
AI_COMPLETION_SUCCESS
AI_COMPLETION_ERROR
AI_FEATURE_TOGGLED
```

### Потенциальные сценарии использования
1. Автоматическое краткое резюме прогноза (summary card)
2. Генерация советов пользователю (что взять с собой: зонт, крем, и т.д.)
3. Объяснение погодных терминов (pressure, humidity) в выбранной локали
4. Переформатирование прогноза в дружественный тон / детский режим

### Roadmap (после базового включения)
- Добавить компонент `AISettings` для локального включения/отключения на уровне пользователя
- Кэшировать успешные ответы в `localStorage` с TTL 15 мин
- Позволить выбор стиля ответа: «кратко», «подробно», «советы»

### Success Criteria (AI)
- < 2s среднее время ответа (при хорошем канале)
- Ошибки < 5% запросов
- Не влияет на производительность основного прогноза при отключении
- Полностью изолируемо удалением `VITE_AI_ENABLED`

---