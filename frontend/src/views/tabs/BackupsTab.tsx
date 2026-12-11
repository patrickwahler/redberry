import { useEffect, useRef, useState } from 'preact/hooks';
import { api } from '../../api/client';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { PlusIcon, TrashIcon, UploadIcon } from '../../components/Icons';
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

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [createBackupBeforeImport, setCreateBackupBeforeImport] = useState(true);
  const [importConfirmOpen, setImportConfirmOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);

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

  const handleFileChange = (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files && input.files.length > 0 ? input.files[0] : null;
    setSelectedFile(file);
    setImportError(null);
    setImportNotice(null);
  };

  const handleImportSubmit = (e: Event) => {
    e.preventDefault();
    if (!selectedFile || isRunning || importing) return;
    setImportError(null);
    setImportNotice(null);
    setImportConfirmOpen(true);
  };

  const handleConfirmImport = async () => {
    if (!selectedFile || isRunning) return;
    setImportConfirmOpen(false);
    setImporting(true);
    setImportError(null);
    setImportNotice(null);
    try {
      const result = await api.importWorld(
        instance.id,
        selectedFile,
        createBackupBeforeImport
      );
      const msg =
        result.backup_created && result.backup_filename
          ? t('worldImport.successWithBackup', {
              level: result.level_name,
              files: result.files_extracted,
              backup: result.backup_filename,
            })
          : t('worldImport.successNoBackup', {
              level: result.level_name,
              files: result.files_extracted,
            });
      setImportNotice(msg);
      onAnnounce(msg);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      await loadBackups();
    } catch (err) {
      setImportError(err instanceof Error ? err.message : t('worldImport.error'));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="tab-panel">
      <section className="card world-import-card" aria-labelledby="world-import-heading">
        <div>
          <h3 id="world-import-heading">{t('worldImport.heading')}</h3>
          <p className="form-hint">{t('worldImport.subtitle')}</p>
        </div>

        {isRunning && (
          <div className="alert alert--info" role="status">
            <span>{t('worldImport.runningNotice')}</span>
          </div>
        )}

        {importing && (
          <div className="alert alert--info" role="status" aria-live="polite">
            <span>{t('worldImport.workingStatus')}</span>
          </div>
        )}

        {importError && (
          <div className="alert alert--error" role="alert">
            <span>{importError}</span>
          </div>
        )}

        {importNotice && (
          <div className="alert alert--ok" role="status" aria-live="polite">
            <span>{importNotice}</span>
          </div>
        )}

        <form className="world-import-form" onSubmit={handleImportSubmit} noValidate>
          <div className="world-import-form__row">
            <div className="form-field world-import-form__field">
              <label htmlFor="world-import-file" className="form-label">
                {t('worldImport.fileLabel')}
              </label>
              <input
                ref={fileInputRef}
                id="world-import-file"
                type="file"
                className="form-input addon-file-input"
                accept=".zip,.tar.gz,.tgz"
                disabled={isRunning || importing}
                onChange={handleFileChange}
              />
            </div>

            <button
              type="submit"
              className="btn btn--primary"
              disabled={isRunning || importing || !selectedFile}
            >
              <UploadIcon />
              <span>{importing ? t('worldImport.importingBtn') : t('worldImport.submitBtn')}</span>
            </button>
          </div>

          <div className="checkbox-row">
            <input
              id="world-import-backup"
              type="checkbox"
              checked={createBackupBeforeImport}
              disabled={isRunning || importing}
              onChange={(e) => setCreateBackupBeforeImport(e.currentTarget.checked)}
            />
            <label htmlFor="world-import-backup" className="form-label">
              {t('worldImport.backupCheckbox')}
            </label>
          </div>
        </form>
      </section>

      <section className="backups-section" aria-labelledby="backups-heading">
        <div className="inline-row inline-row--between">
          <div>
            <h3 id="backups-heading">{t('backups.heading')}</h3>
            <p className="form-hint">{t('backups.subtitle')}</p>
          </div>
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleCreate}
            disabled={creating || importing}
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
                          disabled={isRunning || importing || busyId === bak.id}
                          title={isRunning ? t('backups.restoreDisabledTitle') : undefined}
                        >
                          {t('backups.restoreBtn')}
                        </button>
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          onClick={() => setDeleteTarget(bak)}
                          disabled={importing || busyId === bak.id}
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
      </section>

      <ConfirmDialog
        open={importConfirmOpen}
        title={t('worldImport.confirmTitle')}
        description={
          selectedFile
            ? createBackupBeforeImport
              ? t('worldImport.confirmDescWithBackup', {
                  name: instance.name,
                  filename: selectedFile.name,
                })
              : t('worldImport.confirmDescNoBackup', {
                  name: instance.name,
                  filename: selectedFile.name,
                })
            : ''
        }
        confirmLabel={t('worldImport.confirmBtn')}
        danger
        busy={importing}
        onConfirm={handleConfirmImport}
        onCancel={() => setImportConfirmOpen(false)}
      />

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
