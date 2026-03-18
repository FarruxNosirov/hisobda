import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';
import uz from './locales/uz.json';
import ru from './locales/ru.json';
import en from './locales/en.json';

const fallback = { languageTag: 'uz' };
const { languageTag } = RNLocalize.findBestLanguageTag(['uz', 'ru', 'en']) || fallback;

i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v4',
    resources: {
      uz: { translation: uz },
      ru: { translation: ru },
      en: { translation: en },
    },
    lng: languageTag,
    fallbackLng: 'uz',
    interpolation: { escapeValue: false },
  });

export default i18n;
