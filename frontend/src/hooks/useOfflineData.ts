import { useState, useEffect } from 'react';

interface OfflineData {
  weather: unknown;
  forecast: unknown;
  lastUpdated: number;
}

type OfflineKey = 'weather' | 'forecast';

export function useOfflineData() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getOfflineData = (key: OfflineKey): unknown | null => {
    try {
      const stored = localStorage.getItem('offline-weather-data');
      if (!stored) return null;

      const data = JSON.parse(stored) as OfflineData;
      const maxAge = 30 * 60 * 1000; // 30 minutes

      if (Date.now() - data.lastUpdated > maxAge) {
        return null; // data expired
      }

      return key === 'weather' ? data.weather : data.forecast;
    } catch {
      return null;
    }
  };

  const saveOfflineData = (key: OfflineKey, data: unknown) => {
    const offlineData: OfflineData = {
      weather: key === 'weather' ? data : getOfflineData('weather'),
      forecast: key === 'forecast' ? data : getOfflineData('forecast'),
      lastUpdated: Date.now(),
    };
    try {
      localStorage.setItem('offline-weather-data', JSON.stringify(offlineData));
    } catch (error) {
      console.warn('Failed to save offline data:', error);
    }
  };

  return {
    isOnline,
    saveOfflineData,
    getOfflineData,
  };
}
