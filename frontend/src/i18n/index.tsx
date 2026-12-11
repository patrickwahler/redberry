import { createContext, type ComponentChildren } from 'preact';
import { useCallback, useContext, useEffect, useMemo, useState } from 'preact/hooks';
import { de, type TranslationKey, type Translations } from './de';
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

export type Lang =
  | 'en'
  | 'de'
  | 'it'
  | 'es'
  | 'ru'
  | 'fr'
  | 'pt'
  | 'pl'
  | 'ja'
  | 'zh'
  | 'tr';

export type Language = Lang;
export type { TranslationKey, Translations };

export interface LangOption {
  code: Lang;
  label: string;
}

export const LANG_OPTIONS: ReadonlyArray<LangOption> = [
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
  { code: 'it', label: 'Italiano' },
  { code: 'es', label: 'Español' },
  { code: 'ru', label: 'Русский' },
  { code: 'fr', label: 'Français' },
  { code: 'pt', label: 'Português' },
  { code: 'pl', label: 'Polski' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '中文' },
  { code: 'tr', label: 'Türkçe' },
];

const SUPPORTED_LANGS = new Set<string>(LANG_OPTIONS.map((opt) => opt.code));

const STORAGE_KEY = 'redberry-lang';

const dictionaries: Record<Lang, Translations> = {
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

export function isSupportedLang(value: string | null | undefined): value is Lang {
  return typeof value === 'string' && SUPPORTED_LANGS.has(value);
}

export function getInitialLanguage(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isSupportedLang(saved)) {
      return saved;
    }
  } catch {
    // localStorage unavailable
  }

  if (typeof navigator !== 'undefined') {
    const candidates =
      Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : navigator.language
          ? [navigator.language]
          : [];
    for (const locale of candidates) {
      const primary = locale.toLowerCase().split('-')[0];
      if (isSupportedLang(primary)) {
        return primary;
      }
    }
  }
  return 'en';
}

export function applyDocumentLanguage(lang: Lang): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
}

export type TranslateFn = (
  key: TranslationKey,
  params?: Record<string, string | number>
) => string;

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: TranslateFn;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ComponentChildren }) {
  const [lang, setLangState] = useState<Lang>(() => getInitialLanguage());

  useEffect(() => {
    applyDocumentLanguage(lang);
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    applyDocumentLanguage(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback<TranslateFn>(
    (key, params) => {
      let text = dictionaries[lang][key] ?? dictionaries.en[key] ?? key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          text = text.replaceAll(`{${k}}`, String(v));
        }
      }
      return text;
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
