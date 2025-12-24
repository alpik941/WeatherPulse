import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAvatarURL, uploadAvatar, deleteAvatar } from '../services/storage';

export function useAvatar(userId: string | undefined) {
  const qc = useQueryClient();
  const key = ['avatar', userId];

  const avatarQuery = useQuery({
    queryKey: key,
    queryFn: async () => {
      if (!userId) return null;
      const cacheKey = `avatar_cache_${userId}`;
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as { url: string; ts: number };
          const ttlMs = 1000 * 60 * 60 * 24; // 24h
          if (Date.now() - parsed.ts < ttlMs) {
            return parsed.url;
          }
        } catch { /* ignore parse errors */ }
      }
      const url = await getAvatarURL(userId);
      if (url) localStorage.setItem(cacheKey, JSON.stringify({ url, ts: Date.now() }));
      return url;
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  });

  const upload = useMutation({
    mutationFn: async ({ file, onProgress }: { file: File; onProgress?: (p: any) => void }) => {
      if (!userId) throw new Error('no user');
      const url = await uploadAvatar(userId, file, onProgress);
      localStorage.setItem(`avatar_cache_${userId}`, JSON.stringify({ url, ts: Date.now() }));
      return url;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key })
  });

  const remove = useMutation({
    mutationFn: async () => { if (!userId) throw new Error('no user'); await deleteAvatar(userId); localStorage.removeItem(`avatar_cache_${userId}`); },
    onSuccess: () => qc.invalidateQueries({ queryKey: key })
  });

  return { ...avatarQuery, upload: upload.mutateAsync, remove: remove.mutateAsync };
}
