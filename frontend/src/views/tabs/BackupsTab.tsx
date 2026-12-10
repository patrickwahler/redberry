import { useEffect, useState } from 'preact/hooks';
import { api } from '../../api/client';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { PlusIcon, TrashIcon } from '../../components/Icons';
import type { Backup, InstanceView } from '../../types/api';
import { formatBytes, formatDateTime } from '../../utils/format';

interface BackupsTabProps {
  instance: InstanceView;
  onAnnounce: (msg: string) => void;
}

export function BackupsTab({ instance, onAnnounce }: BackupsTabProps) {
  const [backups, setBackups] = useState<Backup[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<Backup | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Backup | null>(null);

  const isRunning =
    instance.runtime.status === 'running' ||
    instance.runtime.status === 'starting' ||
    instance.runtime.status === 'stopping';

  const loadBackups = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await api.listBackups(instance.id);
      setBackups(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Backups konnten nicht geladen werden.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBackups();
  }, [instance.id]);

  const handleCreate = async () => {
    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      const bak = await api.createBackup(instance.id);
      setBackups((prev) => [bak, ...prev]);
      const msg = `Backup ${bak.filename} erfolgreich erstellt.`;
      setNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Backup konnte nicht erstellt werden.');
    } finally {
      setCreating(false);
    }
  };

  const handleConfirmRestore = async () => {
    if (!restoreTarget) return;
    setBusyId(restoreTarget.id);
    setError(null);
    setNotice(null);
    try {
      await api.restoreBackup(instance.id, restoreTarget.id);
      const msg = `Backup ${restoreTarget.filename} wurde wiederhergestellt.`;
      setNotice(msg);
      onAnnounce(msg);
      setRestoreTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Wiederherstellung fehlgeschlagen.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setError(null);
    setNotice(null);
    try {
      await api.deleteBackup(instance.id, deleteTarget.id);
      setBackups((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      const msg = `Backup ${deleteTarget.filename} gelöscht.`;
      setNotice(msg);
      onAnnounce(msg);
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Backup konnte nicht gelöscht werden.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="tab-panel">
      <div className="inline-row inline-row--between">
        <div>
          <h2>Sicherungen dieser Instanz</h2>
          <p className="form-hint">
            Komprimierte Archive der Welt- und Konfigurationsdaten.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--primary"
          onClick={handleCreate}
          disabled={creating}
        >
          <PlusIcon />
          <span>{creating ? 'Erstellt Backup…' : 'Neues Backup erstellen'}</span>
        </button>
      </div>

      {isRunning && (
        <div className="alert alert--info" role="status">
          <span>
            Hinweis: Die Instanz läuft derzeit. Zum Wiederherstellen eines Backups muss der Server
            zuerst gestoppt werden.
          </span>
        </div>
      )}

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

      {loading ? (
        <p role="status" aria-live="polite">
          Backups werden geladen…
        </p>
      ) : backups.length === 0 ? (
        <div className="empty-state">
          <h2>Noch keine Backups vorhanden</h2>
          <p className="empty-state__desc">
            Erstelle regelmäßig Sicherungen deiner Welt, um im Notfall schnell zurückkehren zu können.
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <caption>Verfügbare Backups ({backups.length})</caption>
            <thead>
              <tr>
                <th scope="col">Dateiname</th>
                <th scope="col">Größe</th>
                <th scope="col">Erstellt am</th>
                <th scope="col">Aktionen</th>
              </tr>
            </thead>
            <tbody>
              {backups.map((bak) => (
                <tr key={bak.id}>
                  <th scope="row" className="mono">
                    {bak.filename}
                  </th>
                  <td>{formatBytes(bak.size_bytes)}</td>
                  <td>{formatDateTime(bak.created_at)}</td>
                  <td>
                    <div className="data-table__actions">
                      <button
                        type="button"
                        className="btn btn--sm"
                        onClick={() => setRestoreTarget(bak)}
                        disabled={isRunning || busyId === bak.id}
                        title={
                          isRunning
                            ? 'Server zuerst stoppen, um ein Backup wiederherzustellen'
                            : undefined
                        }
                      >
                        Wiederherstellen
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => setDeleteTarget(bak)}
                        disabled={busyId === bak.id}
                        aria-label={`Backup ${bak.filename} löschen`}
                      >
                        <TrashIcon />
                        <span>Löschen</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        title="Backup wiederherstellen?"
        description={
          restoreTarget
            ? `Möchtest du wirklich das Backup „${restoreTarget.filename}“ wiederherstellen? Alle aktuellen Welt- und Serverdateien dieser Instanz werden überschrieben.`
            : ''
        }
        confirmLabel="Jetzt wiederherstellen"
        danger
        busy={Boolean(busyId)}
        onConfirm={handleConfirmRestore}
        onCancel={() => setRestoreTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Backup löschen?"
        description={
          deleteTarget
            ? `Soll die Sicherung „${deleteTarget.filename}“ dauerhaft gelöscht werden?`
            : ''
        }
        confirmLabel="Dauerhaft löschen"
        danger
        busy={Boolean(busyId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
