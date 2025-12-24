import { initAnalytics } from '../config/firebase';
import { logEvent as firebaseLogEvent, setUserId, setUserProperties as firebaseSetUserProperties } from 'firebase/analytics';

let analyticsInstance: Awaited<ReturnType<typeof initAnalytics>> | null = null;

async function getAnalytics() {
  if (!analyticsInstance) {
    analyticsInstance = await initAnalytics();
  }
  return analyticsInstance;
}

// Analytics Event Types (согласно промпту)
export enum AnalyticsEvent {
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

export interface AnalyticsParams {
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
  [key: string]: any; // Allow additional params
}

export async function logEvent(event: AnalyticsEvent | string, params?: AnalyticsParams) {
  const analytics = await getAnalytics();
  if (!analytics) return;
  try {
    firebaseLogEvent(analytics, event, params as any);
  } catch (e) {
    console.warn('[Analytics] logEvent failed:', e);
  }
}

export async function setCurrentScreen(screenName: string) {
  await logEvent(AnalyticsEvent.SCREEN_VIEW, { screen_name: screenName });
}

export async function identifyUser(userId: string) {
  const analytics = await getAnalytics();
  if (!analytics) return;
  try {
    setUserId(analytics, userId);
  } catch (e) {
    console.warn('[Analytics] setUserId failed:', e);
  }
}

export async function setUserProperties(properties: Record<string, any>) {
  const analytics = await getAnalytics();
  if (!analytics) return;
  try {
    firebaseSetUserProperties(analytics, properties);
  } catch (e) {
    console.warn('[Analytics] setUserProperties failed:', e);
  }
}
