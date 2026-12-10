import { useEffect, useState } from 'preact/hooks';
import { api } from '../../api/client';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { PlusIcon, TrashIcon } from '../../components/Icons';
import { useI18n } from '../../i18n';
import type { Backup, InstanceView } from '../../types/api';
import { formatBytes, formatDateTime } from '../../utils/format';

interface BackupsTabProps {
  instance: InstanceView;
  onAnnounce: (msg: string) => void;
}

export function BackupsTab({ instance, onAnnounce }: BackupsTabProps) {
  const { lang, t } = useI18n();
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
      setError(err instanceof Error ? err.message : t('backups.loadError'));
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
      const msg = t('backups.createdNotice', { filename: bak.filename });
      setNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('backups.createError'));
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
      const msg = t('backups.restoredNotice', { filename: restoreTarget.filename });
      setNotice(msg);
      onAnnounce(msg);
      setRestoreTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('backups.restoreError'));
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
      const msg = t('backups.deletedNotice', { filename: deleteTarget.filename });
      setNotice(msg);
      onAnnounce(msg);
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('backups.deleteError'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="tab-panel">
      <div className="inline-row inline-row--between">
        <div>
          <h3>{t('backups.heading')}</h3>
          <p className="form-hint">{t('backups.subtitle')}</p>
        </div>
        <button
          type="button"
          className="btn btn--primary"
          onClick={handleCreate}
          disabled={creating}
        >
          <PlusIcon />
          <span>{creating ? t('backups.creatingBtn') : t('backups.createBtn')}</span>
        </button>
      </div>

      {isRunning && (
        <div className="alert alert--info" role="status">
          <span>{t('backups.runningNotice')}</span>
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
          {t('backups.loading')}
        </p>
      ) : backups.length === 0 ? (
        <div className="empty-state">
          <h3>{t('backups.emptyTitle')}</h3>
          <p className="empty-state__desc">{t('backups.emptyDesc')}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <caption>{t('backups.tableCaption', { count: backups.length })}</caption>
            <thead>
              <tr>
                <th scope="col">{t('backups.colFilename')}</th>
                <th scope="col">{t('backups.colSize')}</th>
                <th scope="col">{t('backups.colCreated')}</th>
                <th scope="col">{t('backups.colActions')}</th>
              </tr>
            </thead>
            <tbody>
              {backups.map((bak) => (
                <tr key={bak.id}>
                  <th scope="row" className="mono">
                    {bak.filename}
                  </th>
                  <td>{formatBytes(bak.size_bytes, lang)}</td>
                  <td>{formatDateTime(bak.created_at, lang)}</td>
                  <td>
                    <div className="data-table__actions">
                      <button
                        type="button"
                        className="btn btn--sm"
                        onClick={() => setRestoreTarget(bak)}
                        disabled={isRunning || busyId === bak.id}
                        title={isRunning ? t('backups.restoreDisabledTitle') : undefined}
                      >
                        {t('backups.restoreBtn')}
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => setDeleteTarget(bak)}
                        disabled={busyId === bak.id}
                        aria-label={t('backups.ariaDelete', { filename: bak.filename })}
                      >
                        <TrashIcon />
                        <span>{t('common.delete')}</span>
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
        title={t('backups.confirmRestoreTitle')}
        description={
          restoreTarget
            ? t('backups.confirmRestoreDesc', { filename: restoreTarget.filename })
            : ''
        }
        confirmLabel={t('backups.confirmRestoreBtn')}
        danger
        busy={Boolean(busyId)}
        onConfirm={handleConfirmRestore}
        onCancel={() => setRestoreTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('backups.confirmDeleteTitle')}
        description={
          deleteTarget
            ? t('backups.confirmDeleteDesc', { filename: deleteTarget.filename })
            : ''
        }
        confirmLabel={t('backups.confirmDeleteBtn')}
        danger
        busy={Boolean(busyId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
