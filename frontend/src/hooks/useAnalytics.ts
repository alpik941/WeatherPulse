import { useCallback, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { logEvent, setCurrentScreen, identifyUser, setUserProperties, AnalyticsEvent, type AnalyticsParams } from '../services/analytics';

export function useAnalytics() {
  const { user } = useAuth();

  // Identify user when auth state changes
  useEffect(() => {
    if (user && !user.isAnonymous) {
      identifyUser(user.uid);
      setUserProperties({
        email_verified: user.emailVerified,
        is_anonymous: false,
      });
    }
  }, [user]);

  const trackEvent = useCallback((event: AnalyticsEvent | string, params?: AnalyticsParams) => {
    logEvent(event, params);
  }, []);

  const trackScreen = useCallback((screenName: string) => {
    setCurrentScreen(screenName);
  }, []);

  const trackSearch = useCallback((query: string, resultCount: number) => {
    if (resultCount === 0) {
      logEvent(AnalyticsEvent.SEARCH_NO_RESULTS, { search_query: query });
    } else {
      logEvent(AnalyticsEvent.SEARCH_LOCATION, { search_query: query });
    }
  }, []);

  const trackFavorite = useCallback((action: 'add' | 'remove', locationName: string) => {
    const event = action === 'add' ? AnalyticsEvent.ADD_TO_FAVORITES : AnalyticsEvent.REMOVE_FROM_FAVORITES;
    logEvent(event, { location_name: locationName });
  }, []);

  const trackSettingChange = useCallback((setting: 'temperature' | 'wind' | 'theme' | 'language', value: string) => {
    const eventMap = {
      temperature: AnalyticsEvent.CHANGE_TEMPERATURE_UNIT,
      wind: AnalyticsEvent.CHANGE_WIND_UNIT,
      theme: AnalyticsEvent.CHANGE_THEME,
      language: AnalyticsEvent.CHANGE_LANGUAGE,
    };
    logEvent(eventMap[setting], { unit_type: value });
  }, []);

  const trackAuth = useCallback((action: 'signup' | 'signin' | 'signout', method?: 'google' | 'email' | 'anonymous') => {
    const eventMap = {
      signup: AnalyticsEvent.SIGN_UP_METHOD,
      signin: AnalyticsEvent.SIGN_IN_METHOD,
      signout: AnalyticsEvent.SIGN_OUT,
    };
    logEvent(eventMap[action], method ? { auth_method: method } : undefined);
  }, []);

  const trackError = useCallback((type: 'api' | 'network' | 'location', message: string, code?: string) => {
    const eventMap = {
      api: AnalyticsEvent.API_ERROR,
      network: AnalyticsEvent.NETWORK_ERROR,
      location: AnalyticsEvent.LOCATION_PERMISSION_DENIED,
    };
    logEvent(eventMap[type], { error_message: message, error_code: code });
  }, []);

  return {
    trackEvent,
    trackScreen,
    trackSearch,
    trackFavorite,
    trackSettingChange,
    trackAuth,
    trackError,
  } as const;
}
