import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listFavoriteLocations, addFavoriteLocation, removeFavoriteLocation, reorderFavoriteLocations } from '../services/firestore';

export function useFavoriteLocations(userId: string | undefined) {
  const qc = useQueryClient();
  const queryKey = ['favoriteLocations', userId];
  const query = useQuery({
    queryKey,
    queryFn: async () => userId ? await listFavoriteLocations(userId) : [],
    enabled: !!userId,
    staleTime: 1000 * 60 * 2,
  });

  const add = useMutation({
    mutationFn: async (loc: any) => {
      if (!userId) throw new Error('no user');
      await addFavoriteLocation(userId, loc);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey })
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      if (!userId) throw new Error('no user');
      await removeFavoriteLocation(userId, id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey })
  });

  const reorder = useMutation({
    mutationFn: async (orderedIds: string[]) => {
      if (!userId) throw new Error('no user');
      await reorderFavoriteLocations(userId, orderedIds);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey })
  });

  return { ...query, add: add.mutateAsync, remove: remove.mutateAsync, reorder: reorder.mutateAsync };
}
