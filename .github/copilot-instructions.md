# Copilot instructions for Weather App

Purpose: help AI agents be productive in this Ionic + React + Vite + Capacitor app. Keep suggestions aligned with current patterns and tools.

## Architecture and flow
- UI: Ionic React components (`src/pages`, `src/components`) with React 19 and React Router v5 via `IonReactRouter` and `IonRouterOutlet` in `src/App.tsx`.
  - Routes use v5 API: `<Route path="/" component={Home} />` — don’t propose v6 (`element={<.../>}`) patterns.
- State/data: TanStack React Query (@tanstack/react-query) via a `QueryClientProvider` in `src/main.tsx` with default options (staleTime 5 min).
- Data layer: `src/services/weather.ts` wraps WeatherAPI (axios instance, 10s timeout) and enforces presence of `VITE_WEATHERAPI_KEY`.
  - Exports typed models `CurrentWeatherResponse`, `ForecastResponse`, and helpers `fetchCurrentWeather`, `fetchForecast`, `fetchAlerts`.
- Hooks: Feature hooks encapsulate fetching, caching, settings and offline logic:
  - `useCurrentWeather`, `useForecast`, `useWeatherAlerts` (React Query)
  - `useOfflineData` (localStorage cache + 30 min max age, online/offline events)
  - Settings: `useUserCity`, `useUnits`, `usePressureUnit`, `useTheme` (all persist to localStorage)
- i18n: `src/i18n/index.ts` exposes `useI18n().t(key, vars)`, with base strings in `translations_full.ts` and lightweight inline maps. Language is managed via `LanguageProvider` (`src/contexts/LanguageContext.tsx`) with `auto` detection and `document.documentElement.lang`.
- Native: Capacitor (`capacitor.config.ts`) with Local Notifications configured; Push is commented until Firebase is set up. Android helper `android/run_build.bat` finds JDK 21 and runs Gradle.

## Developer workflows
- Env: create `.env.local` with `VITE_WEATHERAPI_KEY=YOUR_KEY` for WeatherAPI. Missing key throws in `ensureApiKey()`.
- Run web dev server:
  - `npm run dev` (Vite)
- Unit tests:
  - `npm run test.unit` (Vitest, jsdom; setup at `vite.config.ts` and `src/setupTests.ts`). Example test: `src/App.test.tsx`.
- E2E:
  - `npm run test.e2e` (Cypress). Base URL is `http://localhost:5173` (`cypress.config.ts`). The sample spec is placeholder; update selectors before relying on it.
- Build web:
  - `npm run build` (tsc then `vite build`). Output to `dist` (served by Capacitor).
- Android debug build (Windows):
  - `android\run_build.bat` — tries `scripts\find_jdk21.bat`, sets `JAVA_HOME`, and runs `gradlew assembleDebug`.

## Project conventions and patterns
- Data fetching pattern (use React Query, cache, offline save):
  - Example (`src/hooks/useCurrentWeather.ts`):
    - Query key: `['currentWeather', location]`
    - On success: `saveOfflineData('weather', data)`
    - On offline: read from `getOfflineData()` and avoid retries.
  - Follow this shape when adding new queries (key tuple, staleTime ~10 min, offline fallback where sensible).
- Error handling: Catch axios errors via `formatAxiosError()` in `services/weather.ts` to produce user-friendly messages. Prefer returning safe fallbacks for alerts (empty array) to keep UI responsive.
- Settings via hooks: read/write to localStorage and return `[value, setValue] as const`. Reuse existing keys:
  - city: `weatherapp_city`; units: `weatherapp_units`; theme: `weatherapp_theme`; pressure: `pressureUnit`.
- i18n usage: Always wrap UI strings with `useI18n().t('key', vars)`. Add/extend keys in `src/i18n/translations_full.ts`. Language `auto` maps to `navigator.language.slice(0,2)`.
- Routing: Keep v5 `<Route component={...} />` style; new pages live in `src/pages` and return an `IonPage` with `IonHeader`/`IonContent` as in `src/pages/Home.tsx`.
- UI composition: Reuse `WeatherWidget`, `SunCard`, `HourlyStrip`, and `NavBar` for consistent look. CSS variables in `src/styles/tailwind.css` provide light/dark token values. Tailwind is mostly disabled; prefer existing CSS variables and Ionic utilities over introducing a new styling system.
- Time/units: Compute display values based on `useUnits` and `usePressureUnit` (see conversions in `Home.tsx` and `WeatherWidget`).

## Integration notes and gotchas
- React 19 + React Router v5: avoid suggesting Suspense-based data routers or RRv6 APIs.
- Capacitor notifications: `NotificationService.init()` only requests local notification permissions on native. Push is intentionally commented; don’t auto-generate Firebase setup.
- Offline: `useOfflineData` enforces a 30-minute TTL; don’t assume stale offline data is valid beyond that.
- A11Y: `App.tsx` includes an `aria-hidden` observer and a hidden focus guard. Don’t add `aria-hidden` to the focus guard itself.
- Weather icons from WeatherAPI often come as `//...`; ensure `https:` prefix when needed (see `HourlyStrip` and `Home`).

## Examples to follow
- New query hook template:
  ```ts
  export function useAirQuality(location: string) {
    return useQuery({
      queryKey: ['airQuality', location],
      queryFn: () => fetchAirQuality(location),
      staleTime: 1000 * 60 * 10,
    });
  }
  ```
- Rendering with i18n + settings:
  ```tsx
  const { t } = useI18n();
  const [units] = useUnits();
  return <span>{t('home.wind', { speed: units==='metric' ? `${w} км/ч` : `${w} миль/ч` })}</span>;
  ```

## Where to look
- App shell and routing: `src/App.tsx`, `src/main.tsx`
- Data/services: `src/services/weather.ts`
- Hooks (fetching/settings/offline): `src/hooks/*`
- i18n: `src/i18n/index.ts`, `src/i18n/translations_full.ts`
- Native config: `capacitor.config.ts`, `android/run_build.bat`, `scripts/find_jdk21.bat`
- UI examples: `src/pages/Home.tsx`, `src/components/WeatherWidget.tsx`, `src/components/HourlyStrip.tsx`
