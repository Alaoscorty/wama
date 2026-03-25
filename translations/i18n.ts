import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import fr from './fr.json';
import en from './en.json';
import es from './es.json';

const LANGUAGE_DETECTOR = {
  type: 'languageDetector' as const,
  async: true,
  detect: async (callback: (lng: string) => void) => {
    try {
      const savedLanguage = await AsyncStorage.getItem('user-language');
      if (savedLanguage) {
        callback(savedLanguage);
        return;
      }
      const locales = getLocales();
      const deviceLanguage = locales[0]?.languageCode ?? 'fr';
      callback(['fr', 'en', 'es'].includes(deviceLanguage) ? deviceLanguage : 'fr');
    } catch {
      callback('fr');
    }
  },
  init: () => {},
  cacheUserLanguage: async (lng: string) => {
    try {
      await AsyncStorage.setItem('user-language', lng);
    } catch {}
  },
};

const resources = {
  fr: { translation: fr },
  en: { translation: en },
  es: { translation: es },
};

void i18n
  .use(LANGUAGE_DETECTOR)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;

export const changeLanguage = async (language: 'fr' | 'en' | 'es') => {
  await i18n.changeLanguage(language);
};
