import { useI18n } from '../i18n';

export function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();

  return (
    <div className="lang-switch" role="group" aria-label={t('lang.groupLabel')}>
      <button
        type="button"
        className="lang-switch__btn"
        aria-pressed={lang === 'de'}
        aria-label={t('lang.deLabel')}
        onClick={() => setLang('de')}
      >
        DE
      </button>
      <button
        type="button"
        className="lang-switch__btn"
        aria-pressed={lang === 'en'}
        aria-label={t('lang.enLabel')}
        onClick={() => setLang('en')}
      >
        EN
      </button>
    </div>
  );
}
