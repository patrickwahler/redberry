import { useState } from 'preact/hooks';
import { api } from '../../api/client';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { TrashIcon } from '../../components/Icons';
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
  const [name, setName] = useState(instance.name);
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
        port,
        ram_mb: ramMB,
        jvm_args: jvmArgs.trim(),
        auto_start: autoStart,
        eula_accepted: eulaAccepted,
      });
      onUpdated(updated);
      const msg = 'Instanz-Optionen erfolgreich gespeichert.';
      setNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Speichern fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await api.deleteInstance(instance.id);
      onAnnounce(`Instanz „${instance.name}“ wurde gelöscht.`);
      setDeleteDialogOpen(false);
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Instanz konnte nicht gelöscht werden.');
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
        <h2>Konfiguration</h2>

        <div className="form-grid form-grid--2">
          <div className="form-field">
            <label htmlFor="opt-name" className="form-label">
              Anzeigename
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
              Server-Port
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
              Maximaler Arbeitsspeicher (MB)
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

        <div className="form-field">
          <label htmlFor="opt-jvm" className="form-label">
            Zusätzliche JVM-Argumente (optional)
          </label>
          <textarea
            id="opt-jvm"
            className="form-textarea mono"
            value={jvmArgs}
            onInput={(e) => setJvmArgs((e.target as HTMLTextAreaElement).value)}
            placeholder="Leer lassen für optimierte Aikar G1GC-Flags"
          />
          <span className="form-hint">
            Standardmäßig nutzt RedBerry optimierte Aikar G1GC-Flags für Raspberry Pi / ARM64.
          </span>
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={autoStart}
            onChange={(e) => setAutoStart((e.target as HTMLInputElement).checked)}
          />
          <span>Automatisch starten, wenn der RedBerry-Daemon startet</span>
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={eulaAccepted}
            onChange={(e) => setEulaAccepted((e.target as HTMLInputElement).checked)}
          />
          <span>Minecraft-EULA akzeptiert</span>
        </label>

        <div>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Speichert…' : 'Optionen speichern'}
          </button>
        </div>
      </form>

      <section className="card danger-zone" aria-labelledby="danger-zone-heading">
        <h2 id="danger-zone-heading">Gefahrenbereich</h2>
        <p className="form-hint">
          Das Löschen entfernt die Instanz, ihre Weltdaten und alle zugehörigen Backups unwiderruflich.
        </p>
        {isRunning && (
          <p className="form-error">
            Bitte stoppe die Instanz zuerst, bevor du sie löschst.
          </p>
        )}
        <div>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => setDeleteDialogOpen(true)}
            disabled={isRunning || deleting}
          >
            <TrashIcon />
            <span>Instanz dauerhaft löschen</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Instanz dauerhaft löschen?"
        description={`Möchtest du die Instanz „${instance.name}“ (${instance.id}) wirklich vollständig löschen? Alle Welten, Einstellungen und Backups gehen dabei verloren.`}
        confirmLabel="Ja, dauerhaft löschen"
        danger
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
