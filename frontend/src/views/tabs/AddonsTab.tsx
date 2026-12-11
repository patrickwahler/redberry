import { useEffect, useRef, useState } from 'preact/hooks';
import { api } from '../../api/client';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import {
  AlertIcon,
  DownloadIcon,
  PackageIcon,
  RefreshIcon,
  SearchIcon,
  TrashIcon,
  UploadIcon,
} from '../../components/Icons';
import { useI18n } from '../../i18n';
import type {
  AddonItem,
  AddonListResponse,
  AddonSearchHit,
  AddonSearchResponse,
  InstanceView,
} from '../../types/api';
import { engineLabel, formatBytes, formatCompactNumber } from '../../utils/format';

interface AddonsTabProps {
  instance: InstanceView;
  busy: boolean;
  onRestart: (inst: InstanceView) => void;
  onAnnounce: (msg: string) => void;
}

export function AddonsTab({ instance, busy, onRestart, onAnnounce }: AddonsTabProps) {
  const { lang, t } = useI18n();
  const [data, setData] = useState<AddonListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [depNotice, setDepNotice] = useState<string[]>([]);
  const [needsRestart, setNeedsRestart] = useState(false);

  const [busyFilename, setBusyFilename] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AddonItem | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchResults, setSearchResults] = useState<AddonSearchResponse | null>(null);
  const [installingId, setInstallingId] = useState<string | null>(null);

  const isRunningOrStarting =
    instance.runtime.status === 'running' || instance.runtime.status === 'starting';

  const loadAddons = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listAddons(instance.id);
      setData({
        ...res,
        items: Array.isArray(res.items) ? res.items : [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('addons.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setNeedsRestart(false);
    setNotice(null);
    setDepNotice([]);
    setSearchResults(null);
    setHasSearched(false);
    setSearchQuery('');
    loadAddons();
  }, [instance.id]);

  const handleUpload = async (e: Event) => {
    e.preventDefault();
    if (!selectedFile) return;
    setUploading(true);
    setError(null);
    setNotice(null);
    try {
      const item = await api.uploadAddon(instance.id, selectedFile);
      setData((prev) => {
        if (!prev) return prev;
        const filtered = prev.items.filter((i) => i.filename !== item.filename);
        return { ...prev, items: [item, ...filtered] };
      });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setNeedsRestart(true);
      const msg = t('addons.uploadedNotice', { filename: item.filename });
      setNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('addons.uploadError'));
    } finally {
      setUploading(false);
    }
  };

  const handleToggle = async (item: AddonItem) => {
    setBusyFilename(item.filename);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.toggleAddon(instance.id, item.filename);
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.map((i) => (i.filename === item.filename ? updated : i)),
        };
      });
      setNeedsRestart(true);
      const msg = updated.enabled
        ? t('addons.toggledEnabledNotice', { name: updated.name })
        : t('addons.toggledDisabledNotice', { name: updated.name });
      setNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('addons.toggleError'));
    } finally {
      setBusyFilename(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyFilename(deleteTarget.filename);
    setError(null);
    setNotice(null);
    try {
      await api.deleteAddon(instance.id, deleteTarget.filename);
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.filter((i) => i.filename !== deleteTarget.filename),
        };
      });
      setNeedsRestart(true);
      const msg = t('addons.deletedNotice', { name: deleteTarget.name });
      setNotice(msg);
      onAnnounce(msg);
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('addons.deleteError'));
    } finally {
      setBusyFilename(null);
    }
  };

  const handleSearch = async (e: Event) => {
    e.preventDefault();
    setSearching(true);
    setError(null);
    try {
      const res = await api.searchAddons(instance.id, searchQuery.trim(), 12);
      setSearchResults({
        ...res,
        hits: Array.isArray(res.hits) ? res.hits : [],
      });
      setHasSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('addons.searchError'));
    } finally {
      setSearching(false);
    }
  };

  const handleInstall = async (hit: AddonSearchHit) => {
    setInstallingId(hit.project_id);
    setError(null);
    setNotice(null);
    setDepNotice([]);
    try {
      const res = await api.installAddon(instance.id, hit.project_id);
      setData((prev) => {
        if (!prev) return prev;
        const filtered = prev.items.filter((i) => i.filename !== res.item.filename);
        return { ...prev, items: [res.item, ...filtered] };
      });
      setNeedsRestart(true);
      const msg = t('addons.installedNotice', {
        title: hit.title,
        version: res.version_number,
      });
      setNotice(msg);
      onAnnounce(msg);
      if (Array.isArray(res.required_dependencies) && res.required_dependencies.length > 0) {
        setDepNotice(res.required_dependencies);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('addons.installError'));
    } finally {
      setInstallingId(null);
    }
  };

  if (loading) {
    return (
      <div className="tab-panel">
        <p role="status" aria-live="polite">
          {t('addons.loading')}
        </p>
      </div>
    );
  }

  if (data && !data.supported) {
    return (
      <div className="tab-panel">
        <section className="card addon-unsupported" aria-labelledby="addons-unsupported-heading">
          <div className="addon-unsupported__head">
            <PackageIcon className="icon" />
            <h2 id="addons-unsupported-heading">{t('addons.unsupportedTitle')}</h2>
          </div>
          <p className="addon-unsupported__body">{t('addons.unsupportedDesc')}</p>
          <p className="form-hint">{t('addons.unsupportedRecommend')}</p>
        </section>
      </div>
    );
  }

  const isMods = data?.kind === 'mods';
  const items = data?.items ?? [];
  const hits = searchResults?.hits ?? [];
  const engineDisplay = engineLabel(instance.engine);
  const mcVersionDisplay = data?.mc_version || instance.mc_version;

  return (
    <div className="tab-panel">
      {isRunningOrStarting && needsRestart && (
        <div className="alert alert--warn" role="status" aria-live="polite">
          <div className="alert__body">
            <AlertIcon className="icon icon--sm" />
            <div className="alert__content">
              <strong>{t('addons.restartNeededTitle')}</strong>
              <span>{t('addons.restartNeededBody')}</span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => {
              setNeedsRestart(false);
              onRestart(instance);
            }}
            disabled={busy}
          >
            <RefreshIcon />
            <span>{t('addons.restartNowBtn')}</span>
          </button>
        </div>
      )}

      {error && (
        <div className="alert alert--error" role="alert">
          <div className="alert__body">
            <AlertIcon className="icon icon--sm" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {notice && (
        <div className="alert alert--ok" role="status" aria-live="polite">
          <span>{notice}</span>
        </div>
      )}

      {depNotice.length > 0 && (
        <div className="alert alert--warn" role="status" aria-live="polite">
          <div className="alert__body">
            <AlertIcon className="icon icon--sm" />
            <div className="alert__content">
              <strong>{t('addons.depsWarningTitle')}</strong>
              <span>
                {t('addons.depsWarningBody', { deps: depNotice.join(', ') })}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Section 1: Installed Plugins / Mods */}
      <section className="addon-section" aria-labelledby="addons-installed-heading">
        <div className="inline-row inline-row--between">
          <div>
            <h2 id="addons-installed-heading">
              {isMods ? t('addons.installedModsHeading') : t('addons.installedPluginsHeading')}
            </h2>
            <p className="form-hint">
              {isMods ? t('addons.installedSubtitleMods') : t('addons.installedSubtitlePlugins')}
            </p>
          </div>
          <span className="badge badge--engine">
            {engineDisplay} {mcVersionDisplay}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="empty-state">
            <h3>{isMods ? t('addons.emptyModsTitle') : t('addons.emptyPluginsTitle')}</h3>
            <p className="empty-state__desc">{t('addons.emptyDesc')}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <caption>{t('addons.tableCaption', { count: items.length })}</caption>
              <thead>
                <tr>
                  <th scope="col">{t('addons.colName')}</th>
                  <th scope="col">{t('addons.colStatus')}</th>
                  <th scope="col">{t('addons.colSize')}</th>
                  <th scope="col">{t('addons.colActions')}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const isBusy = busyFilename === item.filename;
                  return (
                    <tr key={item.filename}>
                      <th scope="row">
                        <div className="addon-name-cell">
                          <span className="addon-name-cell__title">{item.name}</span>
                          <span className="mono addon-name-cell__file">{item.filename}</span>
                        </div>
                      </th>
                      <td>
                        <span
                          className={`badge ${item.enabled ? 'badge--running' : 'badge--stopped'}`}
                        >
                          {item.enabled ? t('addons.statusActive') : t('addons.statusDisabled')}
                        </span>
                      </td>
                      <td>{formatBytes(item.size_bytes, lang)}</td>
                      <td>
                        <div className="data-table__actions">
                          <button
                            type="button"
                            className="btn btn--sm"
                            onClick={() => handleToggle(item)}
                            disabled={isBusy}
                            aria-label={
                              item.enabled
                                ? t('addons.ariaDisable', { name: item.name })
                                : t('addons.ariaEnable', { name: item.name })
                            }
                          >
                            {item.enabled ? t('addons.disableBtn') : t('addons.enableBtn')}
                          </button>
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            onClick={() => setDeleteTarget(item)}
                            disabled={isBusy}
                            aria-label={t('addons.ariaDelete', { name: item.name })}
                          >
                            <TrashIcon />
                            <span>{t('common.delete')}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Section 2: Upload .jar file */}
      <section className="card" aria-labelledby="addons-upload-heading">
        <div>
          <h2 id="addons-upload-heading">{t('addons.uploadHeading')}</h2>
          <p className="form-hint">
            {isMods ? t('addons.uploadHintMods') : t('addons.uploadHintPlugins')}
          </p>
        </div>

        <form className="addon-upload-form" onSubmit={handleUpload}>
          <div className="form-field addon-upload-form__field">
            <label className="form-label" htmlFor="addon-jar-upload">
              {t('addons.uploadLabel')}
            </label>
            <input
              ref={fileInputRef}
              id="addon-jar-upload"
              type="file"
              accept=".jar"
              className="form-input addon-file-input"
              disabled={uploading}
              onChange={(e) => {
                const input = e.currentTarget;
                setSelectedFile(input.files && input.files.length > 0 ? input.files[0] : null);
              }}
            />
          </div>
          <button
            type="submit"
            className="btn btn--primary"
            disabled={!selectedFile || uploading}
          >
            <UploadIcon />
            <span>{uploading ? t('addons.uploadingBtn') : t('addons.uploadBtn')}</span>
          </button>
        </form>
      </section>

      {/* Section 3: Search & 1-Click Install from Modrinth */}
      <section className="card" aria-labelledby="addons-search-heading">
        <div className="inline-row inline-row--between">
          <h2 id="addons-search-heading">
            {isMods ? t('addons.searchModsHeading') : t('addons.searchPluginsHeading')}
          </h2>
          <span className="badge badge--engine">
            Modrinth · {engineDisplay} {mcVersionDisplay}
          </span>
        </div>

        <form className="addon-search-form" onSubmit={handleSearch}>
          <div className="form-field addon-search-form__field">
            <label className="form-label" htmlFor="addon-search-input">
              {t('addons.searchLabel')}
            </label>
            <input
              id="addon-search-input"
              type="search"
              className="form-input"
              value={searchQuery}
              placeholder={
                isMods
                  ? t('addons.searchPlaceholderMods')
                  : t('addons.searchPlaceholderPlugins')
              }
              onInput={(e) => setSearchQuery(e.currentTarget.value)}
            />
          </div>
          <button type="submit" className="btn btn--primary" disabled={searching}>
            <SearchIcon />
            <span>{searching ? t('addons.searching') : t('addons.searchBtn')}</span>
          </button>
        </form>

        {searching && (
          <p role="status" aria-live="polite" className="form-hint">
            {t('addons.searching')}
          </p>
        )}

        {hasSearched && !searching && hits.length === 0 && (
          <div className="empty-state">
            <h3>{t('addons.noSearchResultsTitle')}</h3>
            <p className="empty-state__desc">{t('addons.noSearchResultsDesc')}</p>
          </div>
        )}

        {hits.length > 0 && (
          <div className="addon-grid">
            {hits.map((hit) => {
              const isInstalling = installingId === hit.project_id;
              return (
                <article key={hit.project_id} className="addon-card">
                  <div className="addon-card__head">
                    {hit.icon_url ? (
                      <img
                        className="addon-icon"
                        src={hit.icon_url}
                        alt=""
                        loading="lazy"
                      />
                    ) : (
                      <div className="addon-icon addon-icon--placeholder" aria-hidden="true">
                        <PackageIcon className="icon" />
                      </div>
                    )}
                    <div className="addon-card__title-group">
                      <h3 className="addon-card__title">{hit.title}</h3>
                      <p className="addon-card__meta">
                        {t('addons.byAuthor', { author: hit.author })} ·{' '}
                        {formatCompactNumber(hit.downloads, lang)} {t('addons.downloads')}
                      </p>
                    </div>
                  </div>
                  <p className="addon-card__desc">{hit.description}</p>
                  <div className="addon-card__footer">
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => handleInstall(hit)}
                      disabled={isInstalling || Boolean(installingId)}
                      aria-label={t('addons.ariaInstall', { title: hit.title })}
                    >
                      <DownloadIcon />
                      <span>
                        {isInstalling ? t('addons.installingBtn') : t('addons.installBtn')}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('addons.confirmDeleteTitle')}
        description={
          deleteTarget
            ? t('addons.confirmDeleteDesc', { filename: deleteTarget.filename })
            : ''
        }
        confirmLabel={t('addons.confirmDeleteBtn')}
        danger
        busy={Boolean(busyFilename)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
