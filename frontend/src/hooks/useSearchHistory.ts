import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listSearchHistory, addSearchHistory } from '../services/firestore';

export function useSearchHistory(userId: string | undefined) {
  const qc = useQueryClient();
  const queryKey = ['searchHistory', userId];
  const query = useQuery({
    queryKey,
    queryFn: async () => userId ? await listSearchHistory(userId) : [],
    enabled: !!userId,
    staleTime: 1000 * 60 * 1,
  });

  const add = useMutation({
    mutationFn: async (item: any) => {
      if (!userId) throw new Error('no user');
      await addSearchHistory(userId, item);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey })
  });

  return { ...query, add: add.mutateAsync };
}
