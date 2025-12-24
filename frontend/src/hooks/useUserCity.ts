import { useState, useEffect } from 'react';

const STORAGE_KEY = 'weatherapp_city';

export function useUserCity(defaultCity: string = 'Moscow') {
  const [city, setCity] = useState<string>(defaultCity);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setCity(saved);
    } catch (error) {
      console.warn('Failed to get city from localStorage:', error);
    }
  }, []);

  const updateCity = (newCity: string) => {
    setCity(newCity);
    try {
      localStorage.setItem(STORAGE_KEY, newCity);
    } catch (error) {
      console.warn('Failed to save city to localStorage:', error);
    }
  };

  return [city, updateCity] as const;
}
