import { useState } from 'preact/hooks';
import {
  CloseIcon,
  PlayIcon,
  PlusIcon,
  RefreshIcon,
  ShieldIcon,
  StopIcon,
} from '../components/Icons';
import { SystemMetricsBar } from '../components/SystemMetricsBar';
import type { AuthStatus, InstanceView, SystemMetrics } from '../types/api';
import { engineLabel, formatMB, getHostDisplay, statusLabel } from '../utils/format';

interface DashboardViewProps {
  metrics: SystemMetrics | null;
  instances: InstanceView[];
  authStatus: AuthStatus;
  busyInstanceId: string | null;
  onStart: (inst: InstanceView) => void;
  onStop: (inst: InstanceView) => void;
  onRestart: (inst: InstanceView) => void;
  onOpenInstance: (id: string) => void;
  onOpenCreate: () => void;
  onNavigateSettings: () => void;
}

const BANNER_DISMISS_KEY = 'redberry-auth-banner-dismissed';

export function DashboardView({
  metrics,
  instances,
  authStatus,
  busyInstanceId,
  onStart,
  onStop,
  onRestart,
  onOpenInstance,
  onOpenCreate,
  onNavigateSettings,
}: DashboardViewProps) {
  const [bannerDismissed, setBannerDismissed] = useState(() => {
    try {
      return localStorage.getItem(BANNER_DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  const handleDismissBanner = () => {
    setBannerDismissed(true);
    try {
      localStorage.setItem(BANNER_DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  const host = getHostDisplay();

  return (
    <>
      <div className="page-header">
        <div className="page-header__title-group">
          <h1>Dashboard</h1>
          <p className="page-subtitle">
            Systemleistung und deine Minecraft-Serverinstanzen im Überblick.
          </p>
        </div>

        <button type="button" className="btn btn--primary" onClick={onOpenCreate}>
          <PlusIcon />
          <span>Neue Instanz</span>
        </button>
      </div>

      {!authStatus.enabled && !bannerDismissed && (
        <div className="alert alert--info" role="region" aria-label="Sicherheitshinweis">
          <div className="alert__body">
            <ShieldIcon />
            <div className="alert__content">
              <strong>Passwortschutz ist optional deaktiviert</strong>
              <span>
                Du kannst in den Einstellungen jederzeit ein Admin-Passwort einrichten, um das
                Web-Interface im Heimnetzwerk zusätzlich abzusichern.
              </span>
              <div className="btn-group">
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={onNavigateSettings}
                >
                  Zu den Einstellungen
                </button>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={handleDismissBanner}
            aria-label="Hinweis ausblenden"
          >
            <CloseIcon />
          </button>
        </div>
      )}

      <SystemMetricsBar metrics={metrics} instances={instances} />

      <section aria-labelledby="instances-heading">
        <div className="page-header">
          <h2 id="instances-heading">Minecraft-Instanzen ({instances.length})</h2>
        </div>

        {instances.length === 0 ? (
          <div className="empty-state">
            <h3>Noch keine Serverinstanzen eingerichtet</h3>
            <p className="empty-state__desc">
              Erstelle deine erste PaperMC- oder Vanilla-Instanz mit automatischem Download,
              RAM-Guard und optimierten Raspberry-Pi-Flags.
            </p>
            <button type="button" className="btn btn--primary" onClick={onOpenCreate}>
              <PlusIcon />
              <span>Erste Instanz erstellen</span>
            </button>
          </div>
        ) : (
          <div className="instances-grid">
            {instances.map((inst) => {
              const st = inst.runtime.status;
              const isRunning = st === 'running';
              const isBusy =
                busyInstanceId === inst.id ||
                st === 'starting' ||
                st === 'stopping' ||
                st === 'downloading';

              return (
                <article key={inst.id} className="card" aria-labelledby={`inst-title-${inst.id}`}>
                  <div className="card__header">
                    <div>
                      <h3 id={`inst-title-${inst.id}`}>{inst.name}</h3>
                      <div className="instance-meta">
                        <span className="badge badge--engine">
                          {engineLabel(inst.engine)} {inst.mc_version}
                        </span>
                        <span className="mono">
                          {host}:{inst.port}
                        </span>
                      </div>
                    </div>

                    <span className={`badge badge--${st}`}>
                      {statusLabel(st, inst.runtime.download_progress)}
                    </span>
                  </div>

                  {st === 'downloading' && (
                    <progress
                      className="rb-progress"
                      value={inst.runtime.download_progress}
                      max={100}
                      aria-label={`Download ${inst.name} ${inst.runtime.download_progress} Prozent`}
                    />
                  )}

                  {inst.runtime.last_error && st === 'error' && (
                    <p className="form-error" role="alert">
                      {inst.runtime.last_error}
                    </p>
                  )}

                  <div className="instance-stats">
                    <div className="instance-stat">
                      <span className="instance-stat__label">RAM</span>
                      <span className="instance-stat__val">
                        {isRunning
                          ? `${formatMB(inst.runtime.ram_used_mb)} / ${formatMB(inst.ram_mb)}`
                          : formatMB(inst.ram_mb)}
                      </span>
                    </div>
                    <div className="instance-stat">
                      <span className="instance-stat__label">CPU</span>
                      <span className="instance-stat__val">
                        {isRunning ? `${inst.runtime.cpu_percent.toFixed(1)} %` : '0 %'}
                      </span>
                    </div>
                    <div className="instance-stat">
                      <span className="instance-stat__label">Spieler</span>
                      <span className="instance-stat__val">{inst.runtime.players_online}</span>
                    </div>
                  </div>

                  <div className="card__footer">
                    <div className="btn-group">
                      {!isRunning ? (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => onStart(inst)}
                          disabled={isBusy}
                          aria-label={`${inst.name} starten`}
                        >
                          <PlayIcon />
                          <span>Start</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            onClick={() => onStop(inst)}
                            disabled={isBusy}
                            aria-label={`${inst.name} stoppen`}
                          >
                            <StopIcon />
                            <span>Stopp</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn--sm"
                            onClick={() => onRestart(inst)}
                            disabled={isBusy}
                            aria-label={`${inst.name} neu starten`}
                          >
                            <RefreshIcon />
                            <span>Neustart</span>
                          </button>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => onOpenInstance(inst.id)}
                    >
                      Verwalten
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
