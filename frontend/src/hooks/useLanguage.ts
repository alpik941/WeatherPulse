import { useLanguageContext } from '../contexts/LanguageContext';
import type { Language } from '../contexts/LanguageContext';

export type { Language };

export function useLanguage() {
  const { language, setLanguage } = useLanguageContext();
  return [language, setLanguage] as const;
}
