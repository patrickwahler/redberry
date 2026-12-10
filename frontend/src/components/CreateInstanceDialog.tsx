import { useEffect, useState } from 'preact/hooks';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import type { EngineType, InstanceView, SystemMetrics, VersionInfo } from '../types/api';
import { formatMB, slugifyId, suggestNextPort } from '../utils/format';
import { Dialog } from './Dialog';
import { EmojiPicker } from './EmojiPicker';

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
  const { lang, t } = useI18n();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [notes, setNotes] = useState('');
  const [id, setId] = useState('');
  const [idEdited, setIdEdited] = useState(false);
  const [engine, setEngine] = useState<EngineType>('paper');
  const [snapshots, setSnapshots] = useState(false);
  const [versions, setVersions] = useState<VersionInfo[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [versionsError, setVersionsError] = useState<string | null>(null);
  const [mcVersion, setMcVersion] = useState('');
  const [port, setPort] = useState(() => suggestNextPort(instances));
  const defaultRamMB = (metrics?.ram_total_mb ?? 4096) >= 3072 ? 2048 : 1024;
  const [ramMB, setRamMB] = useState(defaultRamMB);
  const [motd, setMotd] = useState(() => t('create.motdDefault'));
  const [eulaAccepted, setEulaAccepted] = useState(false);
  const [autoStart, setAutoStart] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPort(suggestNextPort(instances));
    setError(null);
  }, [open, instances]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setVersionsLoading(true);
    setVersionsError(null);

    api
      .getVersions(engine, engine !== 'purpur' && engine !== 'leaf' ? snapshots : false)
      .then((list) => {
        if (!active) return;
        setVersions(list.versions || []);
        setMcVersion(list.latest || list.versions?.[0]?.id || '');
      })
      .catch((err) => {
        if (!active) return;
        setVersions([]);
        setVersionsError(err instanceof Error ? err.message : t('create.versionsError'));
      })
      .finally(() => {
        if (active) setVersionsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, engine, snapshots, t]);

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
      setError(t('create.errName'));
      return;
    }
    if (!/^[a-z0-9][a-z0-9-]{1,38}$/.test(trimmedId)) {
      setError(t('create.errId'));
      return;
    }
    if (!mcVersion) {
      setError(t('create.errVersion'));
      return;
    }
    if (ramMB < 256) {
      setError(t('create.errRam'));
      return;
    }
    if (!eulaAccepted) {
      setError(t('create.errEula'));
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.createInstance({
        id: trimmedId,
        name: trimmedName,
        icon: icon.trim() || undefined,
        notes: notes.trim() || undefined,
        engine,
        mc_version: mcVersion,
        port,
        ram_mb: ramMB,
        eula_accepted: eulaAccepted,
        auto_start: autoStart,
        motd: motd.trim() || undefined,
      });
      setName('');
      setIcon('');
      setNotes('');
      setId('');
      setIdEdited(false);
      setEulaAccepted(false);
      setAutoStart(false);
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('create.errCreate'));
    } finally {
      setSubmitting(false);
    }
  };

  const availRAM = metrics?.ram_available_mb ?? 0;
  const totalRAM = metrics?.ram_total_mb ?? 0;
  const ramRatioPct = totalRAM > 0 ? Math.min(100, Math.round((ramMB / totalRAM) * 100)) : 0;
  const ramWarning = availRAM > 0 && ramMB > Math.max(256, availRAM - 512);
  const eulaUrl =
    lang === 'de'
      ? 'https://www.minecraft.net/de-de/eula'
      : 'https://www.minecraft.net/en-us/eula';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('create.title')}
      titleId="create-instance-title"
      wide
      footer={
        <>
          <button type="button" className="btn" onClick={onClose} disabled={submitting}>
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            form="create-instance-form"
            className="btn btn--primary"
            disabled={submitting || versionsLoading || !mcVersion}
          >
            {submitting ? t('create.submitting') : t('create.submit')}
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
              {t('create.nameLabel')}
            </label>
            <input
              id="inst-name"
              type="text"
              className="form-input"
              value={name}
              onInput={(e) => handleNameChange((e.target as HTMLInputElement).value)}
              placeholder={t('create.namePlaceholder')}
              required
              aria-required="true"
            />
          </div>

          <div className="form-field">
            <label htmlFor="inst-id" className="form-label">
              {t('create.idLabel')}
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
              placeholder={t('create.idPlaceholder')}
              required
              aria-required="true"
              aria-describedby="inst-id-hint"
            />
            <span id="inst-id-hint" className="form-hint">
              {t('create.idHint')}
            </span>
          </div>
        </div>

        <div className="form-grid form-grid--2">
          <div className="form-field">
            <label htmlFor="inst-engine" className="form-label">
              {t('create.engineLabel')}
            </label>
            <select
              id="inst-engine"
              className="form-select"
              value={engine}
              onChange={(e) => setEngine((e.target as HTMLSelectElement).value as EngineType)}
            >
              <option value="paper">{t('create.enginePaper')}</option>
              <option value="purpur">{t('create.enginePurpur')}</option>
              <option value="leaf">{t('create.engineLeaf')}</option>
              <option value="fabric">{t('create.engineFabric')}</option>
              <option value="vanilla">{t('create.engineVanilla')}</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="inst-version" className="form-label">
              {t('create.versionLabel')}
            </label>
            <select
              id="inst-version"
              className="form-select"
              value={mcVersion}
              onChange={(e) => setMcVersion((e.target as HTMLSelectElement).value)}
              disabled={versionsLoading || versions.length === 0}
              aria-busy={versionsLoading}
            >
              {versionsLoading && <option value="">{t('create.versionsLoading')}</option>}
              {!versionsLoading && versions.length === 0 && (
                <option value="">{t('create.versionsEmpty')}</option>
              )}
              {!versionsLoading &&
                versions.map((v) => {
                  const tag = v.latest
                    ? t('create.versionLatest')
                    : v.type === 'prerelease'
                      ? ' [Pre-Release]'
                      : v.type === 'snapshot'
                        ? ' [Snapshot]'
                        : v.type === 'old_beta'
                          ? ' [Beta]'
                          : v.type === 'old_alpha'
                            ? ' [Alpha]'
                            : '';
                  return (
                    <option key={v.id} value={v.id}>
                      {v.id}
                      {tag}
                    </option>
                  );
                })}
            </select>
            {versionsError && (
              <span className="form-error" role="alert">
                {versionsError}
              </span>
            )}
          </div>
        </div>

        {engine !== 'purpur' && engine !== 'leaf' && (
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={snapshots}
              onChange={(e) => setSnapshots((e.target as HTMLInputElement).checked)}
            />
            <span>{t('create.snapshots')}</span>
          </label>
        )}

        <div className="form-grid form-grid--2">
          <div className="form-field">
            <label htmlFor="inst-port" className="form-label">
              {t('create.portLabel')}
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
              {t('create.portHint')}
            </span>
          </div>

          <div className="form-field">
            <label htmlFor="inst-ram" className="form-label">
              {t('create.ramLabel')}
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
                  aria-label={t('create.ramAria', { pct: ramRatioPct })}
                />
                <span id="inst-ram-hint" className={ramWarning ? 'form-error' : 'form-hint'}>
                  {t('create.ramHint', {
                    allocated: formatMB(ramMB, lang),
                    total: formatMB(totalRAM, lang),
                    avail: formatMB(availRAM, lang),
                  })}
                  {ramWarning ? t('create.ramWarnSuffix') : ''}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="inst-motd" className="form-label">
            {t('create.motdLabel')}
          </label>
          <input
            id="inst-motd"
            type="text"
            className="form-input"
            value={motd}
            onInput={(e) => setMotd((e.target as HTMLInputElement).value)}
          />
        </div>

        <EmojiPicker id="inst-icon" value={icon} onChange={setIcon} />

        <div className="form-field">
          <label htmlFor="inst-notes" className="form-label">
            {t('instance.notesLabel')}
          </label>
          <input
            id="inst-notes"
            type="text"
            className="form-input"
            maxLength={280}
            value={notes}
            placeholder={t('instance.notesPlaceholder')}
            onInput={(e) => setNotes((e.target as HTMLInputElement).value)}
          />
          <span className="form-hint">{t('instance.notesHint')}</span>
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={autoStart}
            onChange={(e) => setAutoStart((e.target as HTMLInputElement).checked)}
          />
          <span>{t('create.autoStart')}</span>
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
            {t('create.eulaPrefix')}
            <a href={eulaUrl} target="_blank" rel="noopener noreferrer">
              {t('create.eulaLink')}
            </a>
            {t('create.eulaSuffix')}
          </span>
        </label>
      </form>
    </Dialog>
  );
}
