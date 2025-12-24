import { useQuery } from '@tanstack/react-query';
import { fetchAlerts } from '../services/weather';

export function useWeatherAlerts(location: string) {
  return useQuery({
    queryKey: ['alerts', location],
    queryFn: () => fetchAlerts(location),
    staleTime: 1000 * 60 * 10,
  });
}
