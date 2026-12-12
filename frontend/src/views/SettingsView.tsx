import { useEffect, useState } from 'preact/hooks';
import { api } from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { GlobeIcon, LogoutIcon, RefreshIcon, ShieldIcon } from '../components/Icons';
import { useI18n } from '../i18n';
import type { AuthStatus, NetworkInfo, UpdaterStatus } from '../types/api';

const HOSTNAME_RE = /^[a-z0-9]([a-z0-9-]{0,30}[a-z0-9])?$/;

function normalizeHostname(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\.local\.?$/i, '');
}

interface SettingsViewProps {
  authStatus: AuthStatus;
  onAuthChanged: (status: AuthStatus) => void;
  onLogout: () => void;
  onAnnounce: (msg: string) => void;
}

export function SettingsView({
  authStatus,
  onAuthChanged,
  onLogout,
  onAnnounce,
}: SettingsViewProps) {
  const { t } = useI18n();

  const [setupUser, setSetupUser] = useState('admin');
  const [setupPass, setSetupPass] = useState('');
  const [setupPassConfirm, setSetupPassConfirm] = useState('');
  const [disablePass, setDisablePass] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [ramBuffer, setRamBuffer] = useState(512);
  const [sysLoading, setSysLoading] = useState(true);
  const [sysSaving, setSysSaving] = useState(false);
  const [sysError, setSysError] = useState<string | null>(null);
  const [sysNotice, setSysNotice] = useState<string | null>(null);

  const [updater, setUpdater] = useState<UpdaterStatus | null>(null);
  const [updaterLoading, setUpdaterLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updaterError, setUpdaterError] = useState<string | null>(null);
  const [updaterNotice, setUpdaterNotice] = useState<string | null>(null);

  const [network, setNetwork] = useState<NetworkInfo | null>(null);
  const [netLoading, setNetLoading] = useState(true);
  const [netError, setNetError] = useState<string | null>(null);
  const [hostnameInput, setHostnameInput] = useState('');
  const [hostnameTouched, setHostnameTouched] = useState(false);
  const [netSaving, setNetSaving] = useState(false);
  const [confirmHostnameOpen, setConfirmHostnameOpen] = useState(false);
  const [netSuccess, setNetSuccess] = useState<{ hostname: string; mdnsUrl: string } | null>(null);
  const [sshCopied, setSshCopied] = useState(false);

  useEffect(() => {
    api
      .getSettings()
      .then((s) => {
        const parsed = Number(s.system_ram_buffer_mb);
        if (Number.isFinite(parsed) && parsed >= 128) {
          setRamBuffer(parsed);
        }
      })
      .catch((err) => {
        setSysError(err instanceof Error ? err.message : t('settings.sysLoadError'));
      })
      .finally(() => setSysLoading(false));

    api
      .getNetworkInfo()
      .then((info) => {
        setNetwork(info);
        setHostnameInput(info.hostname);
      })
      .catch((err) => {
        setNetError(err instanceof Error ? err.message : t('settings.netLoadError'));
      })
      .finally(() => setNetLoading(false));

    loadUpdaterStatus(false);
  }, []);

  const loadUpdaterStatus = (forceRefresh = false) => {
    setUpdaterLoading(true);
    setUpdaterError(null);
    api
      .getUpdaterStatus(forceRefresh)
      .then((status) => setUpdater(status))
      .catch((err) => {
        setUpdaterError(err instanceof Error ? err.message : t('settings.updaterLoadError'));
      })
      .finally(() => setUpdaterLoading(false));
  };

  const handleEnableAuth = async (e: Event) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);

    if (setupUser.trim().length < 2) {
      setAuthError(t('settings.authErrUser'));
      return;
    }
    if (setupPass.length < 8) {
      setAuthError(t('settings.authErrPassLen'));
      return;
    }
    if (setupPass !== setupPassConfirm) {
      setAuthError(t('settings.authErrPassMatch'));
      return;
    }

    setAuthBusy(true);
    try {
      const nextStatus = await api.setupAuth(setupUser.trim(), setupPass);
      onAuthChanged(nextStatus);
      setSetupPass('');
      setSetupPassConfirm('');
      const msg = t('settings.authEnabledNotice');
      setAuthNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : t('settings.authEnableFailed'));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDisableAuth = async (e: Event) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    if (!disablePass) {
      setAuthError(t('settings.authErrDisableEmpty'));
      return;
    }
    setAuthBusy(true);
    try {
      const nextStatus = await api.disableAuth(disablePass);
      onAuthChanged(nextStatus);
      setDisablePass('');
      const msg = t('settings.authDisabledNotice');
      setAuthNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : t('settings.authDisableFailed'));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveSystem = async (e: Event) => {
    e.preventDefault();
    setSysError(null);
    setSysNotice(null);
    setSysSaving(true);
    try {
      await api.updateSettings({ system_ram_buffer_mb: ramBuffer });
      const msg = t('settings.sysSavedNotice', { mb: ramBuffer });
      setSysNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setSysError(err instanceof Error ? err.message : t('props.saveError'));
    } finally {
      setSysSaving(false);
    }
  };

  const handleApplyUpdate = async () => {
    setUpdating(true);
    setUpdaterError(null);
    setUpdaterNotice(null);
    try {
      const res = await api.applyUpdate();
      const targetVersion = res.new_version;
      const msg = res.message || t('settings.updaterInstallNotice');
      setUpdaterNotice(msg);
      onAnnounce(msg);

      // Wait briefly for systemd restart, then poll /api/health and auto-reload the UI.
      const startedAt = Date.now();
      const poll = async () => {
        if (Date.now() - startedAt > 45000) {
          setUpdating(false);
          return;
        }
        try {
          const health = await api.getHealth();
          if (health.status === 'ok' && (!targetVersion || health.version === targetVersion || Date.now() - startedAt > 8000)) {
            window.location.reload();
            return;
          }
        } catch {
          // Expected while RedBerry restarts
        }
        window.setTimeout(poll, 1500);
      };
      window.setTimeout(poll, 2500);
    } catch (err) {
      setUpdaterError(err instanceof Error ? err.message : t('settings.updaterApplyError'));
      setUpdating(false);
    }
  };

  const normalizedHostname = normalizeHostname(hostnameInput);

  const validateHostname = (value: string): string | null => {
    if (value.length < 2 || value.length > 32) {
      return t('settings.netErrLength');
    }
    if (value === 'localhost') {
      return t('settings.netErrLocalhost');
    }
    if (!HOSTNAME_RE.test(value)) {
      return t('settings.netErrChars');
    }
    return null;
  };

  const hostnameValidationError = validateHostname(normalizedHostname);
  const showHostnameError = hostnameTouched && hostnameInput.trim().length > 0 && hostnameValidationError !== null;
  const previewHostname = normalizedHostname || network?.hostname || 'redberry';
  const previewUrl = `http://${previewHostname}.local`;
  const sshTargetName =
    normalizedHostname && !hostnameValidationError ? normalizedHostname : 'redberry-2';
  const sshCommand = `sudo hostnamectl set-hostname ${sshTargetName} && sudo systemctl restart avahi-daemon`;

  const handleHostnameSubmit = (e: Event) => {
    e.preventDefault();
    setHostnameTouched(true);
    setNetError(null);
    if (!network?.can_change_hostname) return;
    if (hostnameValidationError) return;
    if (normalizedHostname === network.hostname) return;
    setConfirmHostnameOpen(true);
  };

  const handleConfirmHostnameChange = async () => {
    setNetSaving(true);
    setNetError(null);
    setNetSuccess(null);
    try {
      const res = await api.updateHostname(normalizedHostname);
      setNetwork((prev) =>
        prev
          ? { ...prev, hostname: res.hostname, mdns_url: res.mdns_url }
          : {
              hostname: res.hostname,
              mdns_url: res.mdns_url,
              ip_addresses: [],
              can_change_hostname: true,
            }
      );
      setHostnameInput(res.hostname);
      setHostnameTouched(false);
      setConfirmHostnameOpen(false);
      setNetSuccess({ hostname: res.hostname, mdnsUrl: res.mdns_url });
      onAnnounce(t('settings.netSuccessNotice', { hostname: res.hostname }));
    } catch (err) {
      setConfirmHostnameOpen(false);
      setNetError(err instanceof Error ? err.message : t('settings.netUpdateError'));
    } finally {
      setNetSaving(false);
    }
  };

  const handleCopySshCommand = async () => {
    try {
      await navigator.clipboard.writeText(sshCommand);
      setSshCopied(true);
      onAnnounce(t('settings.netCopied'));
      window.setTimeout(() => setSshCopied(false), 2500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__title-group">
          <h1>{t('settings.title')}</h1>
          <p className="page-subtitle">{t('settings.subtitle')}</p>
        </div>
      </div>

      <div className="settings-grid">
        {/* 1. Security (Opt-In Auth) */}
        <section className="card" aria-labelledby="sec-auth-heading">
          <div className="card__header">
            <div className="inline-row">
              <ShieldIcon />
              <h2 id="sec-auth-heading">{t('settings.authHeading')}</h2>
            </div>
            <span className={authStatus.enabled ? 'badge badge--running' : 'badge badge--stopped'}>
              {authStatus.enabled ? t('settings.authActive') : t('settings.authInactive')}
            </span>
          </div>

          {authError && (
            <div className="alert alert--error" role="alert">
              <span>{authError}</span>
            </div>
          )}
          {authNotice && (
            <div className="alert alert--ok" role="status" aria-live="polite">
              <span>{authNotice}</span>
            </div>
          )}

          {!authStatus.enabled ? (
            <form className="dialog-body" onSubmit={handleEnableAuth}>
              <p className="form-hint">{t('settings.authIntro')}</p>

              <div className="form-grid form-grid--2">
                <div className="form-field">
                  <label htmlFor="auth-setup-user" className="form-label">
                    {t('settings.authUserLabel')}
                  </label>
                  <input
                    id="auth-setup-user"
                    type="text"
                    className="form-input"
                    value={setupUser}
                    onInput={(e) => setSetupUser((e.target as HTMLInputElement).value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="auth-setup-pass" className="form-label">
                    {t('settings.authPassLabel')}
                  </label>
                  <input
                    id="auth-setup-pass"
                    type="password"
                    autoComplete="new-password"
                    className="form-input"
                    value={setupPass}
                    onInput={(e) => setSetupPass((e.target as HTMLInputElement).value)}
                    minLength={8}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="auth-setup-pass2" className="form-label">
                    {t('settings.authPassConfirmLabel')}
                  </label>
                  <input
                    id="auth-setup-pass2"
                    type="password"
                    autoComplete="new-password"
                    className="form-input"
                    value={setupPassConfirm}
                    onInput={(e) => setSetupPassConfirm((e.target as HTMLInputElement).value)}
                    minLength={8}
                    required
                  />
                </div>
              </div>

              <div>
                <button type="submit" className="btn btn--primary" disabled={authBusy}>
                  {authBusy ? t('settings.authEnablingBtn') : t('settings.authEnableBtn')}
                </button>
              </div>
            </form>
          ) : (
            <div className="dialog-body">
              <p>
                {t('settings.authActiveFor')}
                <strong>{authStatus.username || 'admin'}</strong>.
              </p>

              <div className="btn-group">
                <button type="button" className="btn" onClick={onLogout}>
                  <LogoutIcon />
                  <span>{t('settings.authLogoutNow')}</span>
                </button>
              </div>

              <hr className="divider" />

              <form className="dialog-body" onSubmit={handleDisableAuth}>
                <h3>{t('settings.authDisableHeading')}</h3>
                <p className="form-hint">{t('settings.authDisableHint')}</p>
                <div className="form-field">
                  <label htmlFor="auth-disable-pass" className="form-label">
                    {t('settings.authCurrentPassLabel')}
                  </label>
                  <input
                    id="auth-disable-pass"
                    type="password"
                    autoComplete="current-password"
                    className="form-input"
                    value={disablePass}
                    onInput={(e) => setDisablePass((e.target as HTMLInputElement).value)}
                    required
                  />
                </div>
                <div>
                  <button type="submit" className="btn btn--danger" disabled={authBusy}>
                    {authBusy ? t('common.pleaseWait') : t('settings.authDisableBtn')}
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>

        {/* 2. System (RAM-Guard) */}
        <section className="card" aria-labelledby="sec-system-heading">
          <h2 id="sec-system-heading">{t('settings.sysHeading')}</h2>

          {sysError && (
            <div className="alert alert--error" role="alert">
              <span>{sysError}</span>
            </div>
          )}
          {sysNotice && (
            <div className="alert alert--ok" role="status" aria-live="polite">
              <span>{sysNotice}</span>
            </div>
          )}

          <form className="dialog-body" onSubmit={handleSaveSystem}>
            <div className="form-field">
              <label htmlFor="ram-buffer-input" className="form-label">
                {t('settings.ramBufferLabel')}
              </label>
              <input
                id="ram-buffer-input"
                type="number"
                className="form-input"
                min={128}
                max={16384}
                step={64}
                value={ramBuffer}
                onInput={(e) => setRamBuffer(Number((e.target as HTMLInputElement).value))}
                disabled={sysLoading || sysSaving}
                aria-describedby="ram-buffer-hint"
              />
              <span id="ram-buffer-hint" className="form-hint">
                {t('settings.ramBufferHint')}
              </span>
            </div>

            <div>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={sysLoading || sysSaving}
              >
                {sysSaving ? t('common.saving') : t('settings.sysSaveBtn')}
              </button>
            </div>
          </form>
        </section>

        {/* 3. Network & Hostname */}
        <section className="card" aria-labelledby="network-settings-heading">
          <div className="card__header">
            <div className="inline-row">
              <GlobeIcon />
              <h2 id="network-settings-heading">{t('settings.netHeading')}</h2>
            </div>
          </div>

          <p className="form-hint">{t('settings.netMultiPiHint')}</p>

          {netError && (
            <div className="alert alert--error" role="alert">
              <span>{netError}</span>
            </div>
          )}

          {netSuccess && (
            <div className="alert alert--ok network-success-banner" role="status" aria-live="polite">
              <span>{t('settings.netSuccessNotice', { hostname: netSuccess.hostname })}</span>
              <a href={netSuccess.mdnsUrl} className="network-success-link mono">
                {netSuccess.mdnsUrl}
              </a>
            </div>
          )}

          {netLoading ? (
            <p role="status" aria-live="polite">
              {t('settings.netLoading')}
            </p>
          ) : network ? (
            <div className="dialog-body">
              <div className="network-info-grid">
                <div className="network-info-item">
                  <span className="network-info-item__label">{t('settings.netMdnsLabel')}</span>
                  <span className="network-info-item__value">
                    <a href={network.mdns_url} className="network-link mono">
                      {network.mdns_url}
                    </a>
                  </span>
                </div>
                <div className="network-info-item">
                  <span className="network-info-item__label">{t('settings.netIpLabel')}</span>
                  {network.ip_addresses && network.ip_addresses.length > 0 ? (
                    <div className="network-ip-list">
                      {network.ip_addresses.map((ip) => (
                        <a key={ip} href={`http://${ip}`} className="network-ip-badge mono">
                          {`http://${ip}`}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <span className="network-info-item__value mono">{t('settings.netIpNone')}</span>
                  )}
                </div>
              </div>

              <form className="dialog-body" onSubmit={handleHostnameSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="hostname-input" className="form-label">
                    {t('settings.netHostnameLabel')}
                  </label>
                  <input
                    id="hostname-input"
                    type="text"
                    className="form-input mono"
                    value={hostnameInput}
                    placeholder={t('settings.netHostnamePlaceholder')}
                    maxLength={40}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellcheck={false}
                    disabled={netSaving}
                    aria-invalid={showHostnameError ? 'true' : undefined}
                    aria-describedby={
                      showHostnameError
                        ? 'hostname-error hostname-preview hostname-hint'
                        : 'hostname-preview hostname-hint'
                    }
                    onInput={(e) => {
                      setHostnameInput((e.target as HTMLInputElement).value);
                      if (!hostnameTouched) setHostnameTouched(true);
                    }}
                    onBlur={() => setHostnameTouched(true)}
                  />
                  <p id="hostname-preview" className="network-preview">
                    {t('settings.netHostnamePreview')}{' '}
                    <code className="network-preview__url mono">{previewUrl}</code>
                  </p>
                  {showHostnameError && (
                    <span id="hostname-error" className="form-error" role="alert">
                      {hostnameValidationError}
                    </span>
                  )}
                  <span id="hostname-hint" className="form-hint">
                    {t('settings.netHostnameHint')}
                  </span>
                </div>

                {!network.can_change_hostname && (
                  <div className="alert alert--info network-ssh-alert" role="note">
                    <span>{t('settings.netSshInfo')}</span>
                    <div className="network-ssh-row">
                      <code className="network-ssh-cmd mono">{sshCommand}</code>
                      <button
                        type="button"
                        className="btn btn--sm"
                        onClick={handleCopySshCommand}
                      >
                        {sshCopied ? t('settings.netCopied') : t('settings.netCopyCmd')}
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <button
                    type="submit"
                    className="btn btn--primary"
                    disabled={
                      !network.can_change_hostname ||
                      netSaving ||
                      !normalizedHostname ||
                      normalizedHostname === network.hostname ||
                      hostnameValidationError !== null
                    }
                  >
                    {netSaving ? t('settings.netSavingBtn') : t('settings.netSaveBtn')}
                  </button>
                </div>
              </form>
            </div>
          ) : null}
        </section>

        {/* 4. RedBerry Updates (OTA) */}
        <section
          className={updating ? 'card card--updater card--updating' : 'card card--updater'}
          aria-labelledby="sec-updater-heading"
          aria-busy={updating}
        >
          <div className="card__header">
            <h2 id="sec-updater-heading">{t('settings.updaterHeading')}</h2>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => loadUpdaterStatus(true)}
              disabled={updaterLoading || updating}
            >
              <RefreshIcon />
              <span>{t('settings.updaterCheck')}</span>
            </button>
          </div>

          <p className="form-hint">
            {t('settings.updaterPreservePrefix')}
            <code className="mono">/var/lib/redberry</code>
            {t('settings.updaterPreserveSuffix')}
          </p>

          {updaterError && (
            <div className="alert alert--error" role="alert">
              <span>{updaterError}</span>
            </div>
          )}
          {updaterNotice && (
            <div className="alert alert--ok" role="status" aria-live="polite">
              <span>{updaterNotice}</span>
            </div>
          )}

          {updaterLoading ? (
            <p role="status" aria-live="polite">
              {t('settings.updaterChecking')}
            </p>
          ) : updater ? (
            <div className="dialog-body">
              <div className="instance-stats">
                <div className="instance-stat">
                  <span className="instance-stat__label">{t('settings.updaterInstalled')}</span>
                  <span className="instance-stat__val mono">{updater.current_version}</span>
                </div>
                <div className="instance-stat">
                  <span className="instance-stat__label">{t('settings.updaterLatest')}</span>
                  <span className="instance-stat__val mono">
                    {updater.latest_version || updater.current_version}
                  </span>
                </div>
                <div className="instance-stat">
                  <span className="instance-stat__label">{t('settings.updaterStatus')}</span>
                  <span className="instance-stat__val">
                    {!updater.can_self_update && !updater.update_available
                      ? t('settings.updaterStatusUnavailable')
                      : updater.update_available
                        ? t('settings.updaterStatusAvailable')
                        : t('settings.updaterStatusUpToDate')}
                  </span>
                </div>
              </div>

              {updater.reason && <p className="form-hint">{updater.reason}</p>}

              {updater.release_notes && (
                <div>
                  <h3>{t('settings.updaterChangelog')}</h3>
                  <div className="changelog-box">{updater.release_notes}</div>
                </div>
              )}

              {updater.update_available && updater.can_self_update && (
                <div>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={handleApplyUpdate}
                    disabled={updating}
                  >
                    {updating
                      ? t('settings.updaterInstallingBtn')
                      : t('settings.updaterInstallBtn')}
                  </button>
                </div>
              )}
            </div>
          ) : null}

          {updating && (
            <div className="updater-overlay" role="status" aria-live="polite">
              <span className="spinner" aria-hidden="true" />
              <p className="updater-overlay__title">{t('settings.updaterOverlayTitle')}</p>
              <p className="updater-overlay__sub">{t('settings.updaterOverlaySub')}</p>
            </div>
          )}
        </section>

        {/* 4. About RedBerry & Credits */}
        <section className="card" aria-labelledby="sec-about-heading">
          <h2 id="sec-about-heading">{t('settings.aboutHeading')}</h2>
          <p>{t('settings.aboutBody')}</p>
          <p className="form-hint">{t('settings.aboutLicense')}</p>
          <div className="btn-group">
            <a
              href="https://github.com/patrickwahler/redberry"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--sm"
            >
              {t('settings.aboutGithub')}
            </a>
            <a
              href="https://bitekenny.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--sm"
            >
              {t('settings.aboutWebsite')}
            </a>
            <a
              href="https://ko-fi.com/bitekenny"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary btn--sm"
            >
              {t('settings.aboutKofi')}
            </a>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmHostnameOpen}
        title={t('settings.netConfirmTitle')}
        description={t('settings.netConfirmDesc', { url: previewUrl })}
        confirmLabel={t('settings.netConfirmBtn')}
        busy={netSaving}
        onConfirm={handleConfirmHostnameChange}
        onCancel={() => setConfirmHostnameOpen(false)}
      />
    </>
  );
}
