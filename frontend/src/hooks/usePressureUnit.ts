import { useState, useEffect } from 'react';

type PressureUnit = 'hpa' | 'mmhg' | 'inhg';
const STORAGE_KEY = 'pressureUnit';

export function usePressureUnit() {
  const [unit, setUnit] = useState<PressureUnit>(() => {
    try {
      if (typeof window === 'undefined') return 'hpa';
      return (localStorage.getItem(STORAGE_KEY) as PressureUnit) || 'hpa';
    } catch {
      return 'hpa';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, unit);
      try {
          window.dispatchEvent(new CustomEvent('pressureUnitChanged', { detail: unit }));
      } catch {}
    } catch {}
  }, [unit]);
  const onStorage = () => {
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      if (!val) return;
      setUnit(val as PressureUnit);
    } catch {}
  };

  useEffect(() => {
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  return [unit, setUnit] as const;
}

export type { PressureUnit };