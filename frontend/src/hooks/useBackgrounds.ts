import { useState, useCallback } from 'react';
import { uploadBackground, deleteBackground, getBackgroundURL } from '../services/storage';

type WeatherType = 'sunny' | 'rainy' | 'cloudy' | 'snowy' | 'night';

export function useBackgrounds(userId?: string) {
  const [loading, setLoading] = useState(false);
  const [backgrounds, setBackgrounds] = useState<Record<WeatherType, string | null>>({
    sunny: null,
    rainy: null,
    cloudy: null,
    snowy: null,
    night: null,
  });

  const upload = useCallback(async (type: WeatherType, file: File) => {
    if (!userId) throw new Error('User not authenticated');
    setLoading(true);
    try {
      const url = await uploadBackground(userId, file, type);
      setBackgrounds(prev => ({ ...prev, [type]: url }));
      return url;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const remove = useCallback(async (type: WeatherType) => {
    if (!userId) throw new Error('User not authenticated');
    setLoading(true);
    try {
      await deleteBackground(userId, type);
      setBackgrounds(prev => ({ ...prev, [type]: null }));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const get = useCallback(async (type: WeatherType): Promise<string | null> => {
    if (!userId) return null;
    const cached = backgrounds[type];
    if (cached) return cached;
    setLoading(true);
    try {
      const url = await getBackgroundURL(userId, type);
      setBackgrounds(prev => ({ ...prev, [type]: url }));
      return url;
    } finally {
      setLoading(false);
    }
  }, [userId, backgrounds]);

  return {
    backgrounds,
    loading,
    upload,
    remove,
    get,
  } as const;
}
