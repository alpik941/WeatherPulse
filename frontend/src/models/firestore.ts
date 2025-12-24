export interface UserSettings {
  userId: string;
  temperatureUnit: 'celsius' | 'fahrenheit';
  windSpeedUnit: 'kmh' | 'mph' | 'ms';
  pressureUnit: 'hPa' | 'mmHg' | 'inHg';
  timeFormat: '12h' | '24h';
  language: 'ru' | 'en';
  theme: 'light' | 'dark' | 'auto';
  notificationsEnabled: boolean;
  locationPermission: boolean;
  createdAt?: any; // Firestore Timestamp
  updatedAt?: any; // Firestore Timestamp
}

export interface FavoriteLocation {
  id: string;
  cityName: string;
  country: string;
  countryCode: string;
  state?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  addedAt?: any;
  order: number;
  isPrimary: boolean;
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  location: {
    cityName: string;
    country: string;
    coordinates: { lat: number; lon: number };
  };
  searchedAt?: any;
}

export interface WeatherCacheEntry {
  locationKey: string;
  data: {
    current: any;
    hourly: any[];
    daily: any[];
  };
  cachedAt?: any;
  expiresAt?: any;
  apiProvider: string;
}

export interface NotificationSettings {
  locationId: string;
  dailyForecast: {
    enabled: boolean;
    time: string; // HH:mm
  };
  severeWeather: {
    enabled: boolean;
    types: Array<'storm' | 'hurricane' | 'tornado' | 'flood'>;
  };
  temperatureAlert: {
    enabled: boolean;
    threshold: number;
  };
  precipitation: {
    enabled: boolean;
    advanceMinutes: number;
  };
}
