import { de } from './de';
import { en } from './en';
import { es } from './es';
import { fr } from './fr';
import { it } from './it';
import { ja } from './ja';
import { pl } from './pl';
import { pt } from './pt';
import { ru } from './ru';
import { tr } from './tr';
import { zh } from './zh';
import {
  LOCALES,
  NON_DEFAULT_LOCALES,
  type Locale,
  type LocaleMeta,
  type PageKey,
  type Translations,
} from './types';

export { LOCALES, NON_DEFAULT_LOCALES };
export type { Locale, LocaleMeta, PageKey, Translations };

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { code: 'EN', nativeName: 'English', ogLocale: 'en_US' },
  de: { code: 'DE', nativeName: 'Deutsch', ogLocale: 'de_DE' },
  it: { code: 'IT', nativeName: 'Italiano', ogLocale: 'it_IT' },
  es: { code: 'ES', nativeName: 'Español', ogLocale: 'es_ES' },
  ru: { code: 'RU', nativeName: 'Русский', ogLocale: 'ru_RU' },
  fr: { code: 'FR', nativeName: 'Français', ogLocale: 'fr_FR' },
  pt: { code: 'PT', nativeName: 'Português', ogLocale: 'pt_BR' },
  pl: { code: 'PL', nativeName: 'Polski', ogLocale: 'pl_PL' },
  ja: { code: 'JA', nativeName: '日本語', ogLocale: 'ja_JP' },
  zh: { code: 'ZH', nativeName: '中文', ogLocale: 'zh_CN' },
  tr: { code: 'TR', nativeName: 'Türkçe', ogLocale: 'tr_TR' },
};

const DICTIONARIES: Record<Locale, Translations> = {
  en,
  de,
  it,
  es,
  ru,
  fr,
  pt,
  pl,
  ja,
  zh,
  tr,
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
