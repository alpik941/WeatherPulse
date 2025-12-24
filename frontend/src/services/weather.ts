import axios from 'axios';

const API_BASE = 'https://api.weatherapi.com/v1';
const apiKey = import.meta.env.VITE_WEATHERAPI_KEY;

if (!apiKey || apiKey === 'your-weatherapi-key-here') {
  throw new Error(
    '[WeatherAPI] VITE_WEATHERAPI_KEY отсутствует или использует заглушку. ' +
    'Добавьте реальный ключ в файл frontend/.env.local:\n' +
    'VITE_WEATHERAPI_KEY=ваш_ключ_с_weatherapi.com'
  );
}

const client = axios.create({
  baseURL: API_BASE,
  timeout: 10_000,
});

function getLangParam(): string | undefined {
  const supported = new Set(['en','ru','tr','de','es','fr','ar','fa','it']);
  let code = 'en';
  try {
    const docLang = (typeof document !== 'undefined' && document.documentElement?.lang) || '';
    if (docLang) code = docLang.slice(0, 2).toLowerCase();
    else {
      const nav = (typeof navigator !== 'undefined' && (navigator.language || (navigator as any).userLanguage)) || '';
      if (nav) code = String(nav).slice(0, 2).toLowerCase();
    }
  } catch {}
  return supported.has(code) ? code : undefined;
}

function formatAxiosError(err: unknown) {
  const anyErr = err as unknown;
  if (axios.isAxiosError(anyErr)) {
    if (anyErr.code === 'ECONNABORTED') return new Error('Request timed out');
    if (anyErr.response) {
      return new Error(
        `Weather API error: ${anyErr.response.status} ${anyErr.response.statusText}`
      );
    }
    return new Error(`Network error: ${anyErr.message}`);
  }
  return new Error(String(anyErr || 'Unknown error'));
}

function ensureApiKey() {
  if (!apiKey) throw new Error('VITE_WEATHERAPI_KEY is not set');
}

export interface CurrentWeatherResponse {
  location: {
    name: string;
    country: string;
    localtime: string;
    lat: number;
    lon: number;
  };
  current: {
    temp_c: number;
    temp_f: number;
    feelslike_c: number;
    feelslike_f: number;
    pressure_mb?: number;
    pressure_in?: number;
    condition: { text: string; icon: string };
    wind_kph: number;
    wind_mph: number;
    humidity: number;
    aqi?: { [key: string]: unknown };
  };
}

export interface ForecastDay {
  date: string;
  day: {
    maxtemp_c: number;
    mintemp_c: number;
    condition: { text: string; icon: string };
    daily_chance_of_rain: number;
  };
  astro?: {
    sunrise?: string;
    sunset?: string;
  };
  hour: Array<{
    time: string;
    temp_c: number;
    temp_f: number;
    condition: { text: string; icon: string };
    chance_of_rain: number;
    wind_kph: number;
    wind_mph: number;
    wind_degree: number;
  }>;
}

export interface ForecastResponse {
  location: {
    name: string;
    country: string;
    localtime: string;
  };
  forecast: {
    forecastday: ForecastDay[];
  };
}

export async function fetchCurrentWeather(location: string, aqi = true) {
  ensureApiKey();
  try {
    const { data } = await client.get<CurrentWeatherResponse>('/current.json', {
      params: {
        key: apiKey,
        q: location,
        aqi: aqi ? 'yes' : 'no',
        lang: getLangParam(),
      },
    });
    return data;
  } catch (err) {
    throw formatAxiosError(err);
  }
}

export async function fetchForecast(location: string, days = 7) {
  ensureApiKey();
  try {
    const { data } = await client.get<ForecastResponse>('/forecast.json', {
      params: {
        key: apiKey,
        q: location,
        days,
        aqi: 'no',
        alerts: 'no',
        lang: getLangParam(),
      },
    });
    return data;
  } catch (err) {
    throw formatAxiosError(err);
  }
}

export async function fetchAlerts(location: string) {
  ensureApiKey();
  try {
    const { data } = await client.get('/forecast.json', {
      params: {
        key: apiKey,
        q: location,
        days: 1,
        alerts: 'yes',
        lang: getLangParam(),
      },
    });
    return data?.alerts?.alert || data?.forecast?.alerts || [];
  } catch (err) {
    console.warn('fetchAlerts failed:', formatAxiosError(err));
    return [];
  }
}
