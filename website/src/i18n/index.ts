import { de } from './de';
import { en } from './en';
import { es } from './es';
import { it } from './it';
import { ru } from './ru';
import { LOCALES, NON_DEFAULT_LOCALES, type Locale, type LocaleMeta, type PageKey, type Translations } from './types';

export { LOCALES, NON_DEFAULT_LOCALES };
export type { Locale, LocaleMeta, PageKey, Translations };

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { code: 'EN', nativeName: 'English', ogLocale: 'en_US' },
  de: { code: 'DE', nativeName: 'Deutsch', ogLocale: 'de_DE' },
  it: { code: 'IT', nativeName: 'Italiano', ogLocale: 'it_IT' },
  es: { code: 'ES', nativeName: 'Español', ogLocale: 'es_ES' },
  ru: { code: 'RU', nativeName: 'Русский', ogLocale: 'ru_RU' },
};

const DICTIONARIES: Record<Locale, Translations> = {
  en,
  de,
  it,
  es,
  ru,
};

export function getTranslations(lang: Locale): Translations {
  return DICTIONARIES[lang];
}

export function localizedPath(lang: Locale, page: PageKey): string {
  const prefix = lang === 'en' ? '' : `/${lang}`;
  if (page === 'home') {
    return lang === 'en' ? '/' : `/${lang}/`;
  }
  return `${prefix}/${page}`;
}
