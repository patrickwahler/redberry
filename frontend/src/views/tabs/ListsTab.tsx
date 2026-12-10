import { useEffect, useState } from 'preact/hooks';
import { api } from '../../api/client';
import { TrashIcon } from '../../components/Icons';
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

const LIST_TABS: Array<{ id: ListType; label: string; hint: string }> = [
  {
    id: 'ops',
    label: 'Operatoren (ops)',
    hint: 'Spieler mit Administrator-Rechten auf dem Server (ops.json).',
  },
  {
    id: 'whitelist',
    label: 'Whitelist',
    hint: 'Zugelassene Spieler, wenn die Whitelist in den Server-Einstellungen aktiv ist.',
  },
  {
    id: 'banned-players',
    label: 'Gebannte Spieler',
    hint: 'Gesperrte Minecraft-Spielerkonten (banned-players.json).',
  },
  {
    id: 'banned-ips',
    label: 'Gebannte IPs',
    hint: 'Gesperrte IP-Adressen (banned-ips.json).',
  },
];

export function ListsTab({ instance, onAnnounce }: ListsTabProps) {
  const [listType, setListType] = useState<ListType>('ops');
  const [entries, setEntries] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Add form fields
  const [nameOrIp, setNameOrIp] = useState('');
  const [uuid, setUuid] = useState('');
  const [opLevel, setOpLevel] = useState(4);
  const [bypassesLimit, setBypassesLimit] = useState(false);
  const [reason, setReason] = useState('Durch Administrator gesperrt');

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
        setError(err instanceof Error ? err.message : 'Liste konnte nicht geladen werden.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [instance.id, listType]);

  const persistList = async (next: unknown[], successMsg: string) => {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.updateList<unknown[]>(instance.id, listType, next);
      setEntries(Array.isArray(updated) ? updated : next);
      setNotice(successMsg);
      onAnnounce(successMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Liste konnte nicht gespeichert werden.');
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
        reason: reason.trim() || 'Durch Administrator gesperrt',
      } satisfies BannedPlayerEntry;
    } else {
      newEntry = {
        ip: val,
        created: nowISO,
        source: 'RedBerry',
        expires: 'forever',
        reason: reason.trim() || 'Durch Administrator gesperrt',
      } satisfies BannedIPEntry;
    }

    await persistList([...entries, newEntry], `Eintrag „${val}“ hinzugefügt.`);
    setNameOrIp('');
    setUuid('');
  };

  const handleRemove = async (index: number) => {
    const next = entries.filter((_, i) => i !== index);
    await persistList(next, 'Eintrag entfernt.');
  };

  const activeMeta = LIST_TABS.find((t) => t.id === listType)!;

  return (
    <div className="tab-panel">
      <div className="pill-bar" role="group" aria-label="Spielerliste auswählen">
        {LIST_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className="pill-btn"
            aria-pressed={listType === t.id}
            onClick={() => setListType(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <p className="form-hint">{activeMeta.hint}</p>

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

      <form className="card" onSubmit={handleAdd}>
        <h2>Eintrag hinzufügen</h2>
        <div className="form-grid form-grid--2">
          <div className="form-field">
            <label htmlFor="list-primary" className="form-label">
              {listType === 'banned-ips' ? 'IP-Adresse *' : 'Spielername *'}
            </label>
            <input
              id="list-primary"
              type="text"
              className="form-input"
              value={nameOrIp}
              onInput={(e) => setNameOrIp((e.target as HTMLInputElement).value)}
              placeholder={listType === 'banned-ips' ? 'z. B. 192.168.1.50' : 'z. B. Steve'}
              required
            />
          </div>

          {listType !== 'banned-ips' && (
            <div className="form-field">
              <label htmlFor="list-uuid" className="form-label">
                UUID (optional)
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
                Operator-Stufe (1–4)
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
                Grund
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
            <span>Darf das Spielerlimit überschreiten (bypassesPlayerLimit)</span>
          </label>
        )}

        <div>
          <button
            type="submit"
            className="btn btn--primary"
            disabled={saving || !nameOrIp.trim()}
          >
            {saving ? 'Speichert…' : 'Hinzufügen'}
          </button>
        </div>
      </form>

      {loading ? (
        <p role="status" aria-live="polite">
          Liste wird geladen…
        </p>
      ) : entries.length === 0 ? (
        <div className="empty-state">
          <h2>Keine Einträge vorhanden</h2>
          <p className="empty-state__desc">Diese Liste ist derzeit leer.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <caption>{activeMeta.label}</caption>
            <thead>
              <tr>
                <th scope="col">{listType === 'banned-ips' ? 'IP-Adresse' : 'Name'}</th>
                {listType !== 'banned-ips' && <th scope="col">UUID</th>}
                {listType === 'ops' && <th scope="col">Stufe</th>}
                {(listType === 'banned-players' || listType === 'banned-ips') && (
                  <th scope="col">Grund</th>
                )}
                <th scope="col">Aktion</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((raw, idx) => {
                const item = raw as Record<string, unknown>;
                const label = String(item.name || item.ip || 'Unbekannt');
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
                        aria-label={`${label} entfernen`}
                      >
                        <TrashIcon />
                        <span>Entfernen</span>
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
