import { useEffect, useMemo, useState } from 'preact/hooks';
import { api } from '../../api/client';
import { useI18n, type TranslationKey } from '../../i18n';
import type { InstanceView, PropertyCategory, PropertySchema } from '../../types/api';

interface PropertiesTabProps {
  instance: InstanceView;
  onAnnounce: (msg: string) => void;
}

const CATEGORIES: Array<{ id: 'all' | PropertyCategory; labelKey: TranslationKey }> = [
  { id: 'all', labelKey: 'props.catAll' },
  { id: 'gameplay', labelKey: 'props.catGameplay' },
  { id: 'world', labelKey: 'props.catWorld' },
  { id: 'network', labelKey: 'props.catNetwork' },
  { id: 'security', labelKey: 'props.catSecurity' },
  { id: 'performance', labelKey: 'props.catPerformance' },
  { id: 'advanced', labelKey: 'props.catAdvanced' },
];

export function PropertiesTab({ instance, onAnnounce }: PropertiesTabProps) {
  const { lang, t } = useI18n();
  const [schema, setSchema] = useState<PropertySchema[]>([]);
  const [original, setOriginal] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [category, setCategory] = useState<'all' | PropertyCategory>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([api.getPropertiesSchema(), api.getProperties(instance.id)])
      .then(([s, vals]) => {
        if (!active) return;
        setSchema(s);
        setOriginal(vals);
        setDraft({ ...vals });
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : t('props.loadError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [instance.id, t]);

  const dirtyKeys = useMemo(() => {
    const changed: Record<string, string> = {};
    for (const item of schema) {
      const origVal = original[item.key] ?? item.default;
      const curVal = draft[item.key] ?? item.default;
      if (curVal !== origVal) {
        changed[item.key] = curVal;
      }
    }
    return changed;
  }, [schema, original, draft]);

  const dirtyCount = Object.keys(dirtyKeys).length;

  const filteredSchema = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schema.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      const label = (lang === 'en' ? item.label_en || item.label : item.label).toLowerCase();
      const desc = (
        lang === 'en' ? item.description_en || item.description : item.description
      ).toLowerCase();
      return (
        item.key.toLowerCase().includes(q) || label.includes(q) || desc.includes(q)
      );
    });
  }, [schema, category, search, lang]);

  const handleChange = (key: string, value: string) => {
    setSavedNotice(null);
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: Event) => {
    e.preventDefault();
    if (dirtyCount === 0) return;
    setSaving(true);
    setError(null);
    setSavedNotice(null);
    try {
      const updated = await api.updateProperties(instance.id, dirtyKeys);
      setOriginal(updated);
      setDraft({ ...updated });
      const msg =
        instance.runtime.status === 'running'
          ? t('props.savedRunning')
          : t('props.savedStopped');
      setSavedNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('props.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setDraft({ ...original });
    setSavedNotice(null);
  };

  if (loading) {
    return (
      <div className="tab-panel" role="status" aria-live="polite">
        <p>{t('props.loading')}</p>
      </div>
    );
  }

  return (
    <form className="tab-panel" onSubmit={handleSave}>
      {error && (
        <div className="alert alert--error" role="alert">
          <span>{error}</span>
        </div>
      )}

      {savedNotice && (
        <div className="alert alert--ok" role="status" aria-live="polite">
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="properties-toolbar">
        <div className="pill-bar" role="group" aria-label={t('props.filterAria')}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="pill-btn"
              aria-pressed={category === cat.id}
              onClick={() => setCategory(cat.id)}
            >
              {t(cat.labelKey)}
            </button>
          ))}
        </div>

        <div className="properties-search">
          <label htmlFor="prop-search" className="sr-only">
            {t('props.searchLabel')}
          </label>
          <input
            id="prop-search"
            type="search"
            className="form-input"
            value={search}
            onInput={(e) => setSearch((e.target as HTMLInputElement).value)}
            placeholder={t('props.searchPlaceholder')}
          />
        </div>
      </div>

      <p className="form-hint" role="status" aria-live="polite">
        {t('props.showingCount', { shown: filteredSchema.length, total: schema.length })}
      </p>

      <div className="properties-list">
        {filteredSchema.map((prop) => {
          const val = draft[prop.key] ?? prop.default;
          const isDirty = Object.prototype.hasOwnProperty.call(dirtyKeys, prop.key);
          const inputId = `prop-${prop.key}`;
          const descId = `prop-desc-${prop.key}`;
          const displayLabel = lang === 'en' ? prop.label_en || prop.label : prop.label;
          const displayDesc =
            lang === 'en' ? prop.description_en || prop.description : prop.description;

          return (
            <div
              key={prop.key}
              className={isDirty ? 'property-item property-item--dirty' : 'property-item'}
            >
              <div className="property-item__head">
                <label htmlFor={inputId} className="form-label">
                  {displayLabel}
                </label>
                <code className="property-item__key">{prop.key}</code>
              </div>

              <span id={descId} className="form-hint">
                {displayDesc}
              </span>

              {prop.type === 'bool' ? (
                <label className="checkbox-row">
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={val === 'true'}
                    aria-describedby={descId}
                    onChange={(e) =>
                      handleChange(
                        prop.key,
                        (e.target as HTMLInputElement).checked ? 'true' : 'false'
                      )
                    }
                  />
                  <span>
                    {val === 'true' ? t('common.enabledTrue') : t('common.disabledFalse')}
                  </span>
                </label>
              ) : prop.type === 'enum' && prop.options ? (
                <select
                  id={inputId}
                  className="form-select"
                  value={val}
                  aria-describedby={descId}
                  onChange={(e) => handleChange(prop.key, (e.target as HTMLSelectElement).value)}
                >
                  {prop.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : prop.type === 'int' ? (
                <input
                  id={inputId}
                  type="number"
                  className="form-input"
                  value={val}
                  min={prop.min}
                  max={prop.max}
                  aria-describedby={descId}
                  onInput={(e) => handleChange(prop.key, (e.target as HTMLInputElement).value)}
                />
              ) : (
                <input
                  id={inputId}
                  type="text"
                  className="form-input"
                  value={val}
                  aria-describedby={descId}
                  onInput={(e) => handleChange(prop.key, (e.target as HTMLInputElement).value)}
                />
              )}
            </div>
          );
        })}
      </div>

      {dirtyCount > 0 && (
        <div className="sticky-save-bar" role="region" aria-label={t('props.unsavedAria')}>
          <span>
            <strong>{dirtyCount}</strong>{' '}
            {dirtyCount === 1 ? t('props.unsavedOne') : t('props.unsavedMany')}
          </span>
          <div className="btn-group">
            <button type="button" className="btn btn--sm" onClick={handleReset} disabled={saving}>
              {t('props.discard')}
            </button>
            <button type="submit" className="btn btn--primary btn--sm" disabled={saving}>
              {saving ? t('common.saving') : t('props.saveChanges')}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
