import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getWeatherCache, setWeatherCache } from '../services/firestore';

export function useWeatherCache(locationKey: string | undefined) {
  const qc = useQueryClient();
  const queryKey = ['weatherCache', locationKey];
  const query = useQuery({
    queryKey,
    queryFn: async () => locationKey ? await getWeatherCache(locationKey) : null,
    enabled: !!locationKey,
    staleTime: 1000 * 60 * 5,
  });

  const save = useMutation({
    mutationFn: async ({ entry, ttlMs }: { entry: any; ttlMs: number }) => {
      await setWeatherCache(entry, ttlMs);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey })
  });

  return { ...query, save: save.mutateAsync };
}
