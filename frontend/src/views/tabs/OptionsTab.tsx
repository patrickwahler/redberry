import { useState } from 'preact/hooks';
import { api } from '../../api/client';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmojiPicker } from '../../components/EmojiPicker';
import { TrashIcon } from '../../components/Icons';
import { useI18n } from '../../i18n';
import type { InstanceView } from '../../types/api';

interface OptionsTabProps {
  instance: InstanceView;
  onUpdated: (inst: InstanceView) => void;
  onDeleted: () => void;
  onAnnounce: (msg: string) => void;
}

export function OptionsTab({
  instance,
  onUpdated,
  onDeleted,
  onAnnounce,
}: OptionsTabProps) {
  const { t } = useI18n();
  const [name, setName] = useState(instance.name);
  const [icon, setIcon] = useState(instance.icon || '');
  const [notes, setNotes] = useState(instance.notes || '');
  const [port, setPort] = useState(instance.port);
  const [ramMB, setRamMB] = useState(instance.ram_mb);
  const [jvmArgs, setJvmArgs] = useState(instance.jvm_args);
  const [autoStart, setAutoStart] = useState(instance.auto_start);
  const [eulaAccepted, setEulaAccepted] = useState(instance.eula_accepted);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isRunning =
    instance.runtime.status === 'running' || instance.runtime.status === 'starting';

  const handleSave = async (e: Event) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.updateInstance(instance.id, {
        name: name.trim(),
        icon: icon.trim(),
        notes: notes.trim(),
        port,
        ram_mb: ramMB,
        jvm_args: jvmArgs.trim(),
        auto_start: autoStart,
        eula_accepted: eulaAccepted,
      });
      onUpdated(updated);
      const msg = t('options.savedNotice');
      setNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('options.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await api.deleteInstance(instance.id);
      onAnnounce(t('options.deletedNotice', { name: instance.name }));
      setDeleteDialogOpen(false);
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('options.deleteError'));
      setDeleteDialogOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="tab-panel">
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

      <form className="card" onSubmit={handleSave}>
        <h2>{t('options.configHeading')}</h2>

        <div className="form-grid form-grid--2">
          <div className="form-field">
            <label htmlFor="opt-name" className="form-label">
              {t('options.nameLabel')}
            </label>
            <input
              id="opt-name"
              type="text"
              className="form-input"
              value={name}
              onInput={(e) => setName((e.target as HTMLInputElement).value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="opt-port" className="form-label">
              {t('options.portLabel')}
            </label>
            <input
              id="opt-port"
              type="number"
              className="form-input"
              min={1024}
              max={65535}
              value={port}
              onInput={(e) => setPort(Number((e.target as HTMLInputElement).value))}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="opt-ram" className="form-label">
              {t('options.ramLabel')}
            </label>
            <input
              id="opt-ram"
              type="number"
              className="form-input"
              min={256}
              step={128}
              value={ramMB}
              onInput={(e) => setRamMB(Number((e.target as HTMLInputElement).value))}
              required
            />
          </div>
        </div>

        <EmojiPicker id="opt-icon" value={icon} onChange={setIcon} />

        <div className="form-field">
          <label htmlFor="opt-notes" className="form-label">
            {t('instance.notesLabel')}
          </label>
          <input
            id="opt-notes"
            type="text"
            className="form-input"
            maxLength={280}
            value={notes}
            placeholder={t('instance.notesPlaceholder')}
            onInput={(e) => setNotes((e.target as HTMLInputElement).value)}
          />
          <span className="form-hint">{t('instance.notesHint')}</span>
        </div>

        <div className="form-field">
          <label htmlFor="opt-jvm" className="form-label">
            {t('options.jvmLabel')}
          </label>
          <textarea
            id="opt-jvm"
            className="form-textarea mono"
            value={jvmArgs}
            onInput={(e) => setJvmArgs((e.target as HTMLTextAreaElement).value)}
            placeholder={t('options.jvmPlaceholder')}
          />
          <span className="form-hint">{t('options.jvmHint')}</span>
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={autoStart}
            onChange={(e) => setAutoStart((e.target as HTMLInputElement).checked)}
          />
          <span>{t('options.autoStart')}</span>
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={eulaAccepted}
            onChange={(e) => setEulaAccepted((e.target as HTMLInputElement).checked)}
          />
          <span>{t('options.eulaAccepted')}</span>
        </label>

        <div>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? t('common.saving') : t('options.saveBtn')}
          </button>
        </div>
      </form>

      <section className="card danger-zone" aria-labelledby="danger-zone-heading">
        <h3 id="danger-zone-heading">{t('options.dangerHeading')}</h3>
        <p className="form-hint">{t('options.dangerDesc')}</p>
        {isRunning && <p className="form-error">{t('options.stopFirst')}</p>}
        <div>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => setDeleteDialogOpen(true)}
            disabled={isRunning || deleting}
          >
            <TrashIcon />
            <span>{t('options.deleteBtn')}</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t('options.confirmDeleteTitle')}
        description={t('options.confirmDeleteDesc', {
          name: instance.name,
          id: instance.id,
        })}
        confirmLabel={t('options.confirmDeleteBtn')}
        danger
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
