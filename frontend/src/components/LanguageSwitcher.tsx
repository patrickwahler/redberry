import { useId } from 'preact/hooks';
import { isSupportedLang, LANG_OPTIONS, useI18n } from '../i18n';

export function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  const selectId = useId();

  const handleChange = (e: Event) => {
    const val = (e.target as HTMLSelectElement).value;
    if (isSupportedLang(val)) {
      setLang(val);
    }
  };

  return (
    <div className="lang-switch">
      <label htmlFor={selectId} className="sr-only">
        {t('lang.groupLabel')}
      </label>
      <select
        id={selectId}
        className="lang-select"
        value={lang}
        onChange={handleChange}
      >
        {LANG_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code} lang={opt.code}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
