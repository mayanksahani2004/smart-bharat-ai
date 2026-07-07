import { useApp } from '@/lib/context/AppContext';
import { translations } from '@/lib/i18n/translations';

export function useTranslation() {
  const { state } = useApp();
  const lang = state.language || 'en';

  const t = (key: string, fallback = ''): string => {
    const translationSet = translations[lang] || translations.en;
    if (translationSet && translationSet[key]) {
      return translationSet[key];
    }
    // Fallback to English translation
    const englishSet = translations.en;
    if (englishSet && englishSet[key]) {
      return englishSet[key];
    }
    return fallback || key;
  };

  return { t, currentLanguage: lang };
}
