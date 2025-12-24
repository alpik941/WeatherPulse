import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUserSettings, upsertUserSettings } from '../services/firestore';

export function useUserSettings(userId: string | undefined) {
  const qc = useQueryClient();
  const queryKey = ['userSettings', userId];
  const query = useQuery({
    queryKey,
    queryFn: async () => userId ? await getUserSettings(userId) : null,
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      if (!userId) throw new Error('no user');
      await upsertUserSettings(userId, data);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey })
  });

  return { ...query, update: mutation.mutateAsync };
}
