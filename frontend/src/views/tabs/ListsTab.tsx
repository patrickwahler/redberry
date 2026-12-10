import { useEffect, useState } from 'preact/hooks';
import { api } from '../../api/client';
import { TrashIcon } from '../../components/Icons';
import { useI18n, type TranslationKey } from '../../i18n';
import type {
  BannedIPEntry,
  BannedPlayerEntry,
  InstanceView,
  ListType,
  OpEntry,
  WhitelistEntry,
} from '../../types/api';

interface ListsTabProps {
  instance: InstanceView;
  onAnnounce: (msg: string) => void;
}

const LIST_TABS: Array<{ id: ListType; labelKey: TranslationKey; hintKey: TranslationKey }> = [
  { id: 'ops', labelKey: 'lists.opsLabel', hintKey: 'lists.opsHint' },
  { id: 'whitelist', labelKey: 'lists.whitelistLabel', hintKey: 'lists.whitelistHint' },
  {
    id: 'banned-players',
    labelKey: 'lists.bannedPlayersLabel',
    hintKey: 'lists.bannedPlayersHint',
  },
  { id: 'banned-ips', labelKey: 'lists.bannedIpsLabel', hintKey: 'lists.bannedIpsHint' },
];

export function ListsTab({ instance, onAnnounce }: ListsTabProps) {
  const { t } = useI18n();
  const [listType, setListType] = useState<ListType>('ops');
  const [entries, setEntries] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [nameOrIp, setNameOrIp] = useState('');
  const [uuid, setUuid] = useState('');
  const [opLevel, setOpLevel] = useState(4);
  const [bypassesLimit, setBypassesLimit] = useState(false);
  const [reason, setReason] = useState(() => t('lists.reasonDefault'));

  const [whitelistEnabled, setWhitelistEnabled] = useState(false);
  const [whitelistToggling, setWhitelistToggling] = useState(false);
  const isRunning = instance.runtime.status === 'running';

  useEffect(() => {
    if (listType !== 'whitelist') return;
    let active = true;
    api
      .getProperties(instance.id)
      .then((props) => {
        if (!active) return;
        setWhitelistEnabled(props['white-list'] === 'true');
      })
      .catch(() => {
        // non-fatal
      });
    return () => {
      active = false;
    };
  }, [instance.id, listType]);

  const handleToggleWhitelist = async (next: boolean) => {
    setWhitelistToggling(true);
    setError(null);
    setNotice(null);
    try {
      await api.updateProperties(instance.id, { 'white-list': next ? 'true' : 'false' });
      if (isRunning) {
        try {
          await api.sendCommand(instance.id, next ? 'whitelist on' : 'whitelist off');
        } catch {
          // server may be transitioning state
        }
      }
      setWhitelistEnabled(next);
      const msg = next ? t('lists.whitelistEnabledNotice') : t('lists.whitelistDisabledNotice');
      setNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('lists.whitelistToggleError'));
    } finally {
      setWhitelistToggling(false);
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setNotice(null);
    api
      .getList<unknown[]>(instance.id, listType)
      .then((data) => {
        if (!active) return;
        setEntries(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : t('lists.loadError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [instance.id, listType, t]);

  const persistList = async (next: unknown[], successMsg: string) => {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.updateList<unknown[]>(instance.id, listType, next);
      setEntries(Array.isArray(updated) ? updated : next);
      if (listType === 'whitelist' && isRunning) {
        try {
          await api.sendCommand(instance.id, 'whitelist reload');
        } catch {
          // non-fatal
        }
      }
      setNotice(successMsg);
      onAnnounce(successMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('lists.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async (e: Event) => {
    e.preventDefault();
    const val = nameOrIp.trim();
    if (!val) return;

    const nowISO = new Date().toISOString();
    let newEntry: unknown;

    if (listType === 'ops') {
      newEntry = {
        uuid: uuid.trim(),
        name: val,
        level: opLevel,
        bypassesPlayerLimit: bypassesLimit,
      } satisfies OpEntry;
    } else if (listType === 'whitelist') {
      newEntry = {
        uuid: uuid.trim(),
        name: val,
      } satisfies WhitelistEntry;
    } else if (listType === 'banned-players') {
      newEntry = {
        uuid: uuid.trim(),
        name: val,
        created: nowISO,
        source: 'RedBerry',
        expires: 'forever',
        reason: reason.trim() || t('lists.reasonDefault'),
      } satisfies BannedPlayerEntry;
    } else {
      newEntry = {
        ip: val,
        created: nowISO,
        source: 'RedBerry',
        expires: 'forever',
        reason: reason.trim() || t('lists.reasonDefault'),
      } satisfies BannedIPEntry;
    }

    await persistList([...entries, newEntry], t('lists.addedNotice', { val }));
    setNameOrIp('');
    setUuid('');
  };

  const handleRemove = async (index: number) => {
    const next = entries.filter((_, i) => i !== index);
    await persistList(next, t('lists.removedNotice'));
  };

  const activeMeta = LIST_TABS.find((item) => item.id === listType)!;

  return (
    <div className="tab-panel">
      <div className="pill-bar" role="group" aria-label={t('lists.selectAria')}>
        {LIST_TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="pill-btn"
            aria-pressed={listType === item.id}
            onClick={() => setListType(item.id)}
          >
            {t(item.labelKey)}
          </button>
        ))}
      </div>

      <p className="form-hint">{t(activeMeta.hintKey)}</p>

      {error && (
        <div className="alert alert--error" role="alert">
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="alert alert--ok" role="status" aria-live="polite">
          <span>{notice}</span>
        </div>
      )}

      {listType === 'whitelist' && (
        <section className="card" aria-labelledby="whitelist-toggle-heading">
          <div className="card__header">
            <h2 id="whitelist-toggle-heading">{t('lists.whitelistToggleHeading')}</h2>
            <span className={whitelistEnabled ? 'badge badge--running' : 'badge badge--stopped'}>
              {whitelistEnabled ? t('lists.whitelistActive') : t('lists.whitelistInactive')}
            </span>
          </div>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={whitelistEnabled}
              disabled={whitelistToggling}
              onChange={(e) => handleToggleWhitelist((e.target as HTMLInputElement).checked)}
            />
            <span>{t('lists.whitelistToggleLabel')}</span>
          </label>
        </section>
      )}

      <form className="card" onSubmit={handleAdd}>
        <h2>{t('lists.addHeading')}</h2>
        <div className="form-grid form-grid--2">
          <div className="form-field">
            <label htmlFor="list-primary" className="form-label">
              {listType === 'banned-ips' ? t('lists.ipLabel') : t('lists.playerLabel')}
            </label>
            <input
              id="list-primary"
              type="text"
              className="form-input"
              value={nameOrIp}
              onInput={(e) => setNameOrIp((e.target as HTMLInputElement).value)}
              placeholder={
                listType === 'banned-ips'
                  ? t('lists.ipPlaceholder')
                  : t('lists.playerPlaceholder')
              }
              required
            />
          </div>

          {listType !== 'banned-ips' && (
            <div className="form-field">
              <label htmlFor="list-uuid" className="form-label">
                {t('lists.uuidLabel')}
              </label>
              <input
                id="list-uuid"
                type="text"
                className="form-input mono"
                value={uuid}
                onInput={(e) => setUuid((e.target as HTMLInputElement).value)}
                placeholder="00000000-0000-0000-0000-000000000000"
              />
            </div>
          )}

          {listType === 'ops' && (
            <div className="form-field">
              <label htmlFor="list-op-level" className="form-label">
                {t('lists.opLevelLabel')}
              </label>
              <input
                id="list-op-level"
                type="number"
                className="form-input"
                min={1}
                max={4}
                value={opLevel}
                onInput={(e) => setOpLevel(Number((e.target as HTMLInputElement).value))}
              />
            </div>
          )}

          {(listType === 'banned-players' || listType === 'banned-ips') && (
            <div className="form-field">
              <label htmlFor="list-reason" className="form-label">
                {t('lists.reasonLabel')}
              </label>
              <input
                id="list-reason"
                type="text"
                className="form-input"
                value={reason}
                onInput={(e) => setReason((e.target as HTMLInputElement).value)}
              />
            </div>
          )}
        </div>

        {listType === 'ops' && (
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={bypassesLimit}
              onChange={(e) => setBypassesLimit((e.target as HTMLInputElement).checked)}
            />
            <span>{t('lists.bypassLimit')}</span>
          </label>
        )}

        <div>
          <button
            type="submit"
            className="btn btn--primary"
            disabled={saving || !nameOrIp.trim()}
          >
            {saving ? t('common.saving') : t('lists.addBtn')}
          </button>
        </div>
      </form>

      {loading ? (
        <p role="status" aria-live="polite">
          {t('lists.loading')}
        </p>
      ) : entries.length === 0 ? (
        <div className="empty-state">
          <h3>{t('lists.emptyTitle')}</h3>
          <p className="empty-state__desc">{t('lists.emptyDesc')}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <caption>{t(activeMeta.labelKey)}</caption>
            <thead>
              <tr>
                <th scope="col">
                  {listType === 'banned-ips' ? t('lists.colIp') : t('lists.colName')}
                </th>
                {listType !== 'banned-ips' && <th scope="col">{t('lists.colUuid')}</th>}
                {listType === 'ops' && <th scope="col">{t('lists.colLevel')}</th>}
                {(listType === 'banned-players' || listType === 'banned-ips') && (
                  <th scope="col">{t('lists.colReason')}</th>
                )}
                <th scope="col">{t('lists.colAction')}</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((raw, idx) => {
                const item = raw as Record<string, unknown>;
                const label = String(item.name || item.ip || t('lists.unknown'));
                return (
                  <tr key={`${label}-${idx}`}>
                    <th scope="row">{label}</th>
                    {listType !== 'banned-ips' && (
                      <td className="mono">{String(item.uuid || '—')}</td>
                    )}
                    {listType === 'ops' && <td>{String(item.level ?? 4)}</td>}
                    {(listType === 'banned-players' || listType === 'banned-ips') && (
                      <td>{String(item.reason || '—')}</td>
                    )}
                    <td>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => handleRemove(idx)}
                        disabled={saving}
                        aria-label={t('lists.ariaRemove', { label })}
                      >
                        <TrashIcon />
                        <span>{t('common.remove')}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
