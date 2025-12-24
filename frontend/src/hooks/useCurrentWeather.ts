import { useQuery } from '@tanstack/react-query';
import { fetchCurrentWeather, CurrentWeatherResponse } from '../services/weather';
import { useOfflineData } from './useOfflineData';

export function useCurrentWeather(location: string) {
  const { isOnline, saveOfflineData, getOfflineData } = useOfflineData();

  return useQuery<CurrentWeatherResponse | null, Error>({
    queryKey: ['currentWeather', location],
    queryFn: async () => {
      if (!isOnline) {
        const offlineData = getOfflineData('weather') as CurrentWeatherResponse | null;
        if (offlineData) return offlineData;
        throw new Error('Нет подключения к интернету и нет сохраненных данных');
      }
      const data = await fetchCurrentWeather(location, true);
      saveOfflineData('weather', data);
      return data;
    },
    staleTime: 1000 * 60 * 10,
    retry: isOnline ? 2 : 0,
  });
}
