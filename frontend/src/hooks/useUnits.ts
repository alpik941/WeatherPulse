import { useState, useEffect } from 'react';

const STORAGE_KEY = 'weatherapp_units';

export type Units = 'metric' | 'imperial';

export function useUnits(defaultUnits: Units = 'metric') {
  const [units, setUnits] = useState<Units>(defaultUnits);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'imperial' || saved === 'metric') setUnits(saved);
    } catch (error) {
      console.warn('Failed to get units from localStorage:', error);
    }
  }, []);

  const updateUnits = (newUnits: Units) => {
    setUnits(newUnits);
    try {
      localStorage.setItem(STORAGE_KEY, newUnits);
    } catch (error) {
      console.warn('Failed to save units to localStorage:', error);
    }
  };

  return [units, updateUnits] as const;
}
