import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import am from './locales/am.json';
import om from './locales/om.json';

export const LANGUAGE_STORAGE_KEY = 'bati-language';
export const SUPPORTED_LANGUAGES = [
  { code: 'en', shortLabel: 'EN', label: 'English' },
  { code: 'am', shortLabel: 'አማ', label: 'አማርኛ' },
  { code: 'om', shortLabel: 'OM', label: 'Afaan Oromo' },
];

const getInitialLanguage = () => {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && ['en', 'am', 'om'].includes(saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
};

const initialLanguage = getInitialLanguage();
if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLanguage;
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    am: { translation: am },
    om: { translation: om },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

i18n.on('languageChanged', (lng) => {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
  } catch {
    // ignore storage errors
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }
});

export default i18n;
