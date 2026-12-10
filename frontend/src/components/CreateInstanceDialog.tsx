import { useEffect, useState } from 'preact/hooks';
import { api } from '../api/client';
import type { EngineType, InstanceView, SystemMetrics, VersionInfo } from '../types/api';
import { formatMB, slugifyId, suggestNextPort } from '../utils/format';
import { Dialog } from './Dialog';

interface CreateInstanceDialogProps {
  open: boolean;
  onClose: () => void;
  instances: InstanceView[];
  metrics: SystemMetrics | null;
  onCreated: (instance: InstanceView) => void;
}

export function CreateInstanceDialog({
  open,
  onClose,
  instances,
  metrics,
  onCreated,
}: CreateInstanceDialogProps) {
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [idEdited, setIdEdited] = useState(false);
  const [engine, setEngine] = useState<EngineType>('paper');
  const [snapshots, setSnapshots] = useState(false);
  const [versions, setVersions] = useState<VersionInfo[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [versionsError, setVersionsError] = useState<string | null>(null);
  const [mcVersion, setMcVersion] = useState('');
  const [port, setPort] = useState(() => suggestNextPort(instances));
  const [ramMB, setRamMB] = useState(1024);
  const [motd, setMotd] = useState('Willkommen auf meinem RedBerry Minecraft Server!');
  const [eulaAccepted, setEulaAccepted] = useState(false);
  const [autoStart, setAutoStart] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset suggested port when dialog opens
  useEffect(() => {
    if (!open) return;
    setPort(suggestNextPort(instances));
    setError(null);
  }, [open, instances]);

  // Fetch versions whenever dialog opens or engine/snapshots changes
  useEffect(() => {
    if (!open) return;
    let active = true;
    setVersionsLoading(true);
    setVersionsError(null);

    api
      .getVersions(engine, engine === 'vanilla' ? snapshots : false)
      .then((list) => {
        if (!active) return;
        setVersions(list.versions || []);
        setMcVersion(list.latest || list.versions?.[0]?.id || '');
      })
      .catch((err) => {
        if (!active) return;
        setVersions([]);
        setVersionsError(
          err instanceof Error ? err.message : 'Versionen konnten nicht geladen werden.'
        );
      })
      .finally(() => {
        if (active) setVersionsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, engine, snapshots]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!idEdited) {
      setId(slugifyId(val));
    }
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedId = id.trim();
    if (!trimmedName) {
      setError('Bitte gib einen Namen für die Instanz ein.');
      return;
    }
    if (!/^[a-z0-9][a-z0-9-]{1,38}$/.test(trimmedId)) {
      setError(
        'Die Instanz-ID muss 2 bis 39 Zeichen lang sein und darf nur Kleinbuchstaben, Ziffern und Bindestriche enthalten.'
      );
      return;
    }
    if (!mcVersion) {
      setError('Bitte wähle eine Minecraft-Version aus.');
      return;
    }
    if (ramMB < 256) {
      setError('Der Arbeitsspeicher muss mindestens 256 MB betragen.');
      return;
    }
    if (!eulaAccepted) {
      setError('Bitte akzeptiere die Minecraft-EULA, um den Server erstellen zu können.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.createInstance({
        id: trimmedId,
        name: trimmedName,
        engine,
        mc_version: mcVersion,
        port,
        ram_mb: ramMB,
        eula_accepted: eulaAccepted,
        auto_start: autoStart,
        motd: motd.trim() || undefined,
      });
      // Reset form
      setName('');
      setId('');
      setIdEdited(false);
      setEulaAccepted(false);
      setAutoStart(false);
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Instanz konnte nicht erstellt werden.');
    } finally {
      setSubmitting(false);
    }
  };

  const availRAM = metrics?.ram_available_mb ?? 0;
  const totalRAM = metrics?.ram_total_mb ?? 0;
  const ramRatioPct = totalRAM > 0 ? Math.min(100, Math.round((ramMB / totalRAM) * 100)) : 0;
  const ramWarning = availRAM > 0 && ramMB > Math.max(256, availRAM - 512);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Neue Minecraft-Instanz erstellen"
      titleId="create-instance-title"
      wide
      footer={
        <>
          <button type="button" className="btn" onClick={onClose} disabled={submitting}>
            Abbrechen
          </button>
          <button
            type="submit"
            form="create-instance-form"
            className="btn btn--primary"
            disabled={submitting || versionsLoading || !mcVersion}
          >
            {submitting ? 'Wird erstellt…' : 'Instanz erstellen'}
          </button>
        </>
      }
    >
      <form id="create-instance-form" className="dialog-body" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="alert alert--error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <div className="form-grid form-grid--2">
          <div className="form-field">
            <label htmlFor="inst-name" className="form-label">
              Instanz-Name *
            </label>
            <input
              id="inst-name"
              type="text"
              className="form-input"
              value={name}
              onInput={(e) => handleNameChange((e.target as HTMLInputElement).value)}
              placeholder="z. B. Survival Welt"
              required
              aria-required="true"
            />
          </div>

          <div className="form-field">
            <label htmlFor="inst-id" className="form-label">
              Instanz-ID (Slug) *
            </label>
            <input
              id="inst-id"
              type="text"
              className="form-input mono"
              value={id}
              onInput={(e) => {
                setIdEdited(true);
                setId((e.target as HTMLInputElement).value.toLowerCase());
              }}
              placeholder="survival-welt"
              required
              aria-required="true"
              aria-describedby="inst-id-hint"
            />
            <span id="inst-id-hint" className="form-hint">
              Nur Kleinbuchstaben, Ziffern und Bindestriche.
            </span>
          </div>
        </div>

        <div className="form-grid form-grid--2">
          <div className="form-field">
            <label htmlFor="inst-engine" className="form-label">
              Server-Engine *
            </label>
            <select
              id="inst-engine"
              className="form-select"
              value={engine}
              onChange={(e) => setEngine((e.target as HTMLSelectElement).value as EngineType)}
            >
              <option value="paper">PaperMC (Empfohlen für Raspberry Pi)</option>
              <option value="vanilla">Vanilla (Offiziell von Mojang)</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="inst-version" className="form-label">
              Minecraft-Version *
            </label>
            <select
              id="inst-version"
              className="form-select"
              value={mcVersion}
              onChange={(e) => setMcVersion((e.target as HTMLSelectElement).value)}
              disabled={versionsLoading || versions.length === 0}
              aria-busy={versionsLoading}
            >
              {versionsLoading && <option value="">Versionen werden geladen…</option>}
              {!versionsLoading && versions.length === 0 && (
                <option value="">Keine Versionen verfügbar</option>
              )}
              {!versionsLoading &&
                versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.id}
                    {v.latest ? ' (Aktuell)' : ''}
                    {v.type === 'snapshot' ? ' [Snapshot]' : ''}
                  </option>
                ))}
            </select>
            {versionsError && (
              <span className="form-error" role="alert">
                {versionsError}
              </span>
            )}
          </div>
        </div>

        {engine === 'vanilla' && (
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={snapshots}
              onChange={(e) => setSnapshots((e.target as HTMLInputElement).checked)}
            />
            <span>Entwickler-Snapshots anzeigen (Vanilla)</span>
          </label>
        )}

        <div className="form-grid form-grid--2">
          <div className="form-field">
            <label htmlFor="inst-port" className="form-label">
              Server-Port *
            </label>
            <input
              id="inst-port"
              type="number"
              className="form-input"
              min={1024}
              max={65535}
              value={port}
              onInput={(e) => setPort(Number((e.target as HTMLInputElement).value))}
              required
              aria-describedby="inst-port-hint"
            />
            <span id="inst-port-hint" className="form-hint">
              Nächster freier Port automatisch vorgeschlagen.
            </span>
          </div>

          <div className="form-field">
            <label htmlFor="inst-ram" className="form-label">
              Arbeitsspeicher (MB) *
            </label>
            <input
              id="inst-ram"
              type="number"
              className="form-input"
              min={256}
              max={totalRAM > 0 ? totalRAM : 32768}
              step={128}
              value={ramMB}
              onInput={(e) => setRamMB(Number((e.target as HTMLInputElement).value))}
              required
              aria-describedby="inst-ram-hint"
            />
            {totalRAM > 0 && (
              <>
                <progress
                  className={
                    ramWarning
                      ? 'rb-progress rb-progress--warn'
                      : 'rb-progress rb-progress--ok'
                  }
                  value={ramRatioPct}
                  max={100}
                  aria-label={`Zugewiesener RAM entspricht ${ramRatioPct} Prozent des Gesamtspeichers`}
                />
                <span id="inst-ram-hint" className={ramWarning ? 'form-error' : 'form-hint'}>
                  {formatMB(ramMB)} von {formatMB(totalRAM)} gesamt (aktuell frei:{' '}
                  {formatMB(availRAM)})
                  {ramWarning
                    ? ' — Achtung: Knapp über dem sicheren OS-Puffer.'
                    : ''}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="inst-motd" className="form-label">
            Server-Beschreibung (MOTD)
          </label>
          <input
            id="inst-motd"
            type="text"
            className="form-input"
            value={motd}
            onInput={(e) => setMotd((e.target as HTMLInputElement).value)}
          />
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={autoStart}
            onChange={(e) => setAutoStart((e.target as HTMLInputElement).checked)}
          />
          <span>Instanz automatisch beim Systemstart hochfahren</span>
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={eulaAccepted}
            onChange={(e) => setEulaAccepted((e.target as HTMLInputElement).checked)}
            required
            aria-required="true"
          />
          <span>
            Ich akzeptiere die{' '}
            <a
              href="https://www.minecraft.net/de-de/eula"
              target="_blank"
              rel="noopener noreferrer"
            >
              Minecraft-EULA
            </a>{' '}
            (erforderlich zum Starten des Servers).
          </span>
        </label>
      </form>
    </Dialog>
  );
}
