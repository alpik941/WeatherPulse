import { createContext, useContext, ReactNode, useState, useEffect } from 'react';

const STORAGE_KEY = 'weatherapp_language';
export type Language = 'auto' | 'en' | 'ru' | 'tr' | 'de' | 'es' | 'fr' | 'ar' | 'fa' | 'it';

const isValid = (s: string | null): s is Language => {
  return !!s && ['auto','en','ru','tr','de','es','fr','ar','fa','it'].includes(s);
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('auto');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (isValid(saved)) {
        setLanguageState(saved);
      }
    } catch {
      console.warn('Failed to get language from localStorage');
    }
  }, []);

  useEffect(() => {
    if (language === 'auto') {
      let detectedLang = 'en';
      try {
        const nav = navigator?.language || (navigator as any)?.userLanguage;
        if (nav && typeof nav === 'string') {
          detectedLang = nav.slice(0, 2);
        }
      } catch {}
      document.documentElement.lang = detectedLang;
    } else {
      document.documentElement.lang = language;
    }
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {}
  }, [language]);

  const setLanguage = (lang: Language) => {
    if (!isValid(lang)) return;
    setLanguageState(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguageContext() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguageContext must be used within LanguageProvider');
  }
  return context;
}
