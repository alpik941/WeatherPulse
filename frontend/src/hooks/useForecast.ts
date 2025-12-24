import { useQuery } from '@tanstack/react-query';
import { fetchForecast, ForecastResponse } from '../services/weather';
import { useOfflineData } from './useOfflineData';

export function useForecast(location: string, days: number) {
  const { isOnline, saveOfflineData, getOfflineData } = useOfflineData();

  return useQuery<ForecastResponse | null, Error>({
    queryKey: ['forecast', location, days],
    queryFn: async () => {
      if (!isOnline) {
        const offline = getOfflineData('forecast') as ForecastResponse | null;
        if (offline) return offline;
        throw new Error('Нет подключения к интернету и нет сохраненных данных прогноза');
      }
      const data = await fetchForecast(location, days);
      saveOfflineData('forecast', data);
      return data;
    },
    staleTime: 1000 * 60 * 10,
    retry: isOnline ? 2 : 0,
  });
}
