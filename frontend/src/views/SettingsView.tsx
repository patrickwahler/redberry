import { useEffect, useState } from 'preact/hooks';
import { api } from '../api/client';
import { LogoutIcon, RefreshIcon, ShieldIcon } from '../components/Icons';
import type { AuthStatus, UpdaterStatus } from '../types/api';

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
  // Security form state
  const [setupUser, setSetupUser] = useState('admin');
  const [setupPass, setSetupPass] = useState('');
  const [setupPassConfirm, setSetupPassConfirm] = useState('');
  const [disablePass, setDisablePass] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // System settings state
  const [ramBuffer, setRamBuffer] = useState(512);
  const [sysLoading, setSysLoading] = useState(true);
  const [sysSaving, setSysSaving] = useState(false);
  const [sysError, setSysError] = useState<string | null>(null);
  const [sysNotice, setSysNotice] = useState<string | null>(null);

  // Updater state
  const [updater, setUpdater] = useState<UpdaterStatus | null>(null);
  const [updaterLoading, setUpdaterLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updaterError, setUpdaterError] = useState<string | null>(null);
  const [updaterNotice, setUpdaterNotice] = useState<string | null>(null);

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
        setSysError(err instanceof Error ? err.message : 'Einstellungen konnten nicht geladen werden.');
      })
      .finally(() => setSysLoading(false));

    loadUpdaterStatus();
  }, []);

  const loadUpdaterStatus = (forceRefresh = false) => {
    setUpdaterLoading(true);
    setUpdaterError(null);
    api
      .getUpdaterStatus(forceRefresh)
      .then((status) => setUpdater(status))
      .catch((err) => {
        setUpdaterError(
          err instanceof Error ? err.message : 'Update-Status konnte nicht abgerufen werden.'
        );
      })
      .finally(() => setUpdaterLoading(false));
  };

  const handleEnableAuth = async (e: Event) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);

    if (setupUser.trim().length < 2) {
      setAuthError('Der Benutzername muss mindestens 2 Zeichen lang sein.');
      return;
    }
    if (setupPass.length < 8) {
      setAuthError('Das Passwort muss mindestens 8 Zeichen lang sein.');
      return;
    }
    if (setupPass !== setupPassConfirm) {
      setAuthError('Die Passwörter stimmen nicht überein.');
      return;
    }

    setAuthBusy(true);
    try {
      const nextStatus = await api.setupAuth(setupUser.trim(), setupPass);
      onAuthChanged(nextStatus);
      setSetupPass('');
      setSetupPassConfirm('');
      const msg = 'Passwortschutz erfolgreich aktiviert.';
      setAuthNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Passwortschutz konnte nicht aktiviert werden.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDisableAuth = async (e: Event) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    if (!disablePass) {
      setAuthError('Bitte gib dein aktuelles Passwort ein, um den Schutz zu deaktivieren.');
      return;
    }
    setAuthBusy(true);
    try {
      const nextStatus = await api.disableAuth(disablePass);
      onAuthChanged(nextStatus);
      setDisablePass('');
      const msg = 'Passwortschutz wurde deaktiviert.';
      setAuthNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Deaktivierung fehlgeschlagen.');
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
      const msg = `RAM-Guard System-Puffer auf ${ramBuffer} MB gespeichert.`;
      setSysNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setSysError(err instanceof Error ? err.message : 'Speichern fehlgeschlagen.');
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
      const msg =
        res.message || 'Update wird installiert. Der RedBerry-Dienst startet in Kürze neu.';
      setUpdaterNotice(msg);
      onAnnounce(msg);
    } catch (err) {
      setUpdaterError(err instanceof Error ? err.message : 'Update konnte nicht installiert werden.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__title-group">
          <h1>Einstellungen & Updates</h1>
          <p className="page-subtitle">
            Sicherheit, RAM-Guard, RedBerry-Updates und Projektinformationen.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        {/* 1. Sicherheit (Opt-In Auth) */}
        <section className="card" aria-labelledby="sec-auth-heading">
          <div className="card__header">
            <div className="inline-row">
              <ShieldIcon />
              <h2 id="sec-auth-heading">Sicherheit (Opt-In Passwortschutz)</h2>
            </div>
            <span className={authStatus.enabled ? 'badge badge--running' : 'badge badge--stopped'}>
              {authStatus.enabled ? 'Aktiv' : 'Deaktiviert'}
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
              <p className="form-hint">
                Aktiviere optional einen lokalen Login mit Argon2id-Passworthashing, um RedBerry
                vor unbefugtem Zugriff im Netzwerk zu schützen.
              </p>

              <div className="form-grid form-grid--2">
                <div className="form-field">
                  <label htmlFor="auth-setup-user" className="form-label">
                    Admin-Benutzername *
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
                    Passwort (mind. 8 Zeichen) *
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
                    Passwort bestätigen *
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
                  {authBusy ? 'Wird aktiviert…' : 'Passwortschutz aktivieren'}
                </button>
              </div>
            </form>
          ) : (
            <div className="dialog-body">
              <p>
                Der Passwortschutz ist aktiv für Benutzer{' '}
                <strong>{authStatus.username || 'admin'}</strong>.
              </p>

              <div className="btn-group">
                <button type="button" className="btn" onClick={onLogout}>
                  <LogoutIcon />
                  <span>Jetzt abmelden</span>
                </button>
              </div>

              <hr className="divider" />

              <form className="dialog-body" onSubmit={handleDisableAuth}>
                <h3>Passwortschutz deaktivieren</h3>
                <p className="form-hint">
                  Um das Passwort zu entfernen (oder danach ein neues festzulegen), bestätige dein
                  aktuelles Passwort.
                </p>
                <div className="form-field">
                  <label htmlFor="auth-disable-pass" className="form-label">
                    Aktuelles Passwort *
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
                    {authBusy ? 'Bitte warten…' : 'Passwortschutz deaktivieren'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>

        {/* 2. System (RAM-Guard) */}
        <section className="card" aria-labelledby="sec-system-heading">
          <h2 id="sec-system-heading">System & RAM-Guard</h2>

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
                RAM-Guard System-Puffer (MB)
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
                Mindest-Arbeitsspeicher, der immer für das Betriebssystem (z. B. Raspberry Pi OS)
                und den RedBerry-Daemon reserviert bleibt. Empfohlen: 512 MB.
              </span>
            </div>

            <div>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={sysLoading || sysSaving}
              >
                {sysSaving ? 'Speichert…' : 'System-Einstellungen speichern'}
              </button>
            </div>
          </form>
        </section>

        {/* 3. RedBerry Updates (OTA) */}
        <section className="card" aria-labelledby="sec-updater-heading">
          <div className="card__header">
            <h2 id="sec-updater-heading">RedBerry Updates (OTA)</h2>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => loadUpdaterStatus(true)}
              disabled={updaterLoading}
            >
              <RefreshIcon />
              <span>Prüfen</span>
            </button>
          </div>

          <p className="form-hint">
            Hinweis: Bei einem RedBerry-Update bleiben alle Minecraft-Welten, Backups und
            Einstellungen in <code className="mono">/var/lib/redberry</code> vollständig erhalten.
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
              Prüfe auf neue Versionen…
            </p>
          ) : updater ? (
            <div className="dialog-body">
              <div className="instance-stats">
                <div className="instance-stat">
                  <span className="instance-stat__label">Installierte Version</span>
                  <span className="instance-stat__val mono">{updater.current_version}</span>
                </div>
                <div className="instance-stat">
                  <span className="instance-stat__label">Neueste Version</span>
                  <span className="instance-stat__val mono">
                    {updater.latest_version || updater.current_version}
                  </span>
                </div>
                <div className="instance-stat">
                  <span className="instance-stat__label">Status</span>
                  <span className="instance-stat__val">
                    {updater.update_available
                      ? updater.can_self_update
                        ? 'Update verfügbar'
                        : 'Update verfügbar (manuell)'
                      : updater.can_self_update
                        ? 'Aktuell'
                        : 'Nur Anzeige'}
                  </span>
                </div>
              </div>

              {updater.reason && <p className="form-hint">{updater.reason}</p>}

              {updater.release_notes && (
                <div>
                  <h3>Änderungen (Changelog)</h3>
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
                    {updating ? 'Installiert Update…' : 'Update installieren'}
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </section>

        {/* 4. Über RedBerry */}
        <section className="card" aria-labelledby="sec-about-heading">
          <h2 id="sec-about-heading">Über RedBerry</h2>
          <p>
            RedBerry ist ein schlanker, barrierefreier Open-Source Minecraft Server Manager speziell
            für Raspberry Pi und Linux-Server — entwickelt mit Go, SQLite und Preact.
          </p>
          <p className="form-hint">Lizenz: MIT License · Frei und quelloffen.</p>
          <div className="btn-group">
            <a
              href="https://github.com/patrickwahler/redberry"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--sm"
            >
              GitHub-Repository
            </a>
            <a
              href="https://github.com/sponsors/patrickwahler"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ghost btn--sm"
            >
              Projekt freiwillig unterstützen (Sponsor)
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
