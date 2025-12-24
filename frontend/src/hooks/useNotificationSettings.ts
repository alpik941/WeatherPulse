import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getNotificationSettings, setNotificationSettings } from '../services/firestore';

export function useNotificationSettings(userId: string | undefined) {
  const qc = useQueryClient();
  const queryKey = ['notificationSettings', userId];
  const query = useQuery({
    queryKey,
    queryFn: async () => userId ? await getNotificationSettings(userId) : [],
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  });

  const setOne = useMutation({
    mutationFn: async (settings: any) => {
      if (!userId) throw new Error('no user');
      await setNotificationSettings(userId, settings);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey })
  });

  return { ...query, set: setOne.mutateAsync };
}
