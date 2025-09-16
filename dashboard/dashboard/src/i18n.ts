import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import hi from './locales/hi.json';
import as from './locales/en.json'; // Placeholder for Assamese
import bn from './locales/en.json'; // Placeholder for Bengali
import mni from './locales/en.json'; // Placeholder for Manipuri
import lus from './locales/en.json'; // Placeholder for Mizo
import brx from './locales/en.json'; // Placeholder for Bodo

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources: {
      en: {
        translation: en,
      },
      hi: {
        translation: hi,
      },
      as: { // Assamese
        translation: as,
      },
      bn: { // Bengali
        translation: bn,
      },
      mni: { // Manipuri
        translation: mni,
      },
      lus: { // Mizo
        translation: lus,
      },
      brx: { // Bodo
        translation: brx,
      },
    },
    lng: 'en', // default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });

export default i18n;