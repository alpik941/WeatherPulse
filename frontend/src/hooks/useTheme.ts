import { useEffect, useState } from 'react';

const STORAGE_KEY = 'weatherapp_theme';
export type Theme = 'light' | 'dark' | 'system';

export function useTheme(defaultTheme: Theme = 'system') {
  const [theme, setTheme] = useState<Theme>(defaultTheme);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        setTheme(saved);
      }
    } catch (error) {
      console.warn('Failed to get theme from localStorage:', error);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.removeProperty('--ion-background-color');
    root.style.removeProperty('--ion-text-color');
    document.body.style.removeProperty('outline');
    document.body.style.removeProperty('background');
    const apply = (t: Theme) => {
      if (t === 'system') {
        let prefersDark = false;
        try {
          if (window.matchMedia) {
            prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          }
        } catch {}
        root.classList.toggle('dark', prefersDark);
        root.classList.toggle('light', !prefersDark);
      } else {
        root.classList.toggle('dark', t === 'dark');
        root.classList.toggle('light', t === 'light');
      }
    };

    apply(theme);

    let mq: MediaQueryList | null = null;
    const onChange = () => {
      if (theme === 'system') apply('system');
    };

    try {
      if (window.matchMedia) {
        mq = window.matchMedia('(prefers-color-scheme: dark)');
        mq?.addEventListener?.('change', onChange);
      }
    } catch {}

    return () => {
      try {
        mq?.removeEventListener?.('change', onChange);
      } catch {}
    };
  }, [theme]);

  const updateTheme = (t: Theme) => {
    setTheme(t);
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch (error) {
      console.warn('Failed to save theme to localStorage:', error);
    }
  };

  return [theme, updateTheme] as const;
}
