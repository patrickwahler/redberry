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
import { useI18n } from '../i18n';
import type { AuthStatus, InstanceView, SystemMetrics } from '../types/api';
import {
  engineLabel,
  formatMB,
  formatNumber1,
  getHostDisplay,
  statusLabel,
} from '../utils/format';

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
  const { lang, t } = useI18n();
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
          <h1>{t('dashboard.title')}</h1>
          <p className="page-subtitle">{t('dashboard.subtitle')}</p>
        </div>

        <button type="button" className="btn btn--primary" onClick={onOpenCreate}>
          <PlusIcon />
          <span>{t('dashboard.newInstance')}</span>
        </button>
      </div>

      {!authStatus.enabled && !bannerDismissed && (
        <div className="alert alert--info" role="region" aria-label={t('dashboard.authBannerLabel')}>
          <div className="alert__body">
            <ShieldIcon />
            <div className="alert__content">
              <strong>{t('dashboard.authBannerTitle')}</strong>
              <span>{t('dashboard.authBannerBody')}</span>
              <div className="btn-group">
                <button type="button" className="btn btn--sm" onClick={onNavigateSettings}>
                  {t('dashboard.authBannerBtn')}
                </button>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={handleDismissBanner}
            aria-label={t('dashboard.authBannerDismiss')}
          >
            <CloseIcon />
          </button>
        </div>
      )}

      <SystemMetricsBar metrics={metrics} instances={instances} />

      <section className="instances-section" aria-labelledby="instances-heading">
        <div className="page-header instances-section__header">
          <h2 id="instances-heading">
            {t('dashboard.instancesHeading', { count: instances.length })}
          </h2>
        </div>

        {instances.length === 0 ? (
          <div className="empty-state">
            <h3>{t('dashboard.emptyTitle')}</h3>
            <p className="empty-state__desc">{t('dashboard.emptyDesc')}</p>
            <button type="button" className="btn btn--primary" onClick={onOpenCreate}>
              <PlusIcon />
              <span>{t('dashboard.createFirst')}</span>
            </button>
          </div>
        ) : (
          <div className="instances-grid">
            {instances.map((inst) => {
              const st = inst.runtime.status;
              const isRunning = st === 'running';
              const isStarting = st === 'starting';
              const isBusy = busyInstanceId === inst.id;
              const isStartDisabled =
                isBusy || st === 'stopping' || st === 'downloading';

              return (
                <article
                  key={inst.id}
                  className="card instance-card"
                  aria-labelledby={`inst-title-${inst.id}`}
                >
                  <div className="card__header">
                    <div className="instance-title-group">
                      <h3 id={`inst-title-${inst.id}`} className="instance-title">
                        {inst.icon && (
                          <span className="instance-icon" aria-hidden="true">
                            {inst.icon}
                          </span>
                        )}
                        <span>{inst.name}</span>
                      </h3>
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
                      {statusLabel(st, t, inst.runtime.download_progress)}
                    </span>
                  </div>

                  {inst.notes && <p className="instance-notes">{inst.notes}</p>}

                  {st === 'downloading' && (
                    <progress
                      className="rb-progress"
                      value={inst.runtime.download_progress}
                      max={100}
                      aria-label={t('dashboard.ariaDownload', {
                        name: inst.name,
                        pct: inst.runtime.download_progress,
                      })}
                    />
                  )}

                  {inst.runtime.last_error && st === 'error' && (
                    <p className="form-error" role="alert">
                      {inst.runtime.last_error}
                    </p>
                  )}

                  <div className="instance-stats">
                    <div className="instance-stat">
                      <span className="instance-stat__label">{t('dashboard.statRam')}</span>
                      <span className="instance-stat__val">
                        {isRunning
                          ? `${formatMB(inst.runtime.ram_used_mb, lang)} / ${formatMB(inst.ram_mb, lang)}`
                          : formatMB(inst.ram_mb, lang)}
                      </span>
                    </div>
                    <div className="instance-stat">
                      <span className="instance-stat__label">{t('dashboard.statCpu')}</span>
                      <span className="instance-stat__val">
                        {isRunning ? `${formatNumber1(inst.runtime.cpu_percent, lang)} %` : '0 %'}
                      </span>
                    </div>
                    <div className="instance-stat">
                      <span className="instance-stat__label">{t('dashboard.statPlayers')}</span>
                      <span className="instance-stat__val">{inst.runtime.players_online}</span>
                    </div>
                  </div>

                  <div className="card__footer">
                    <div className="btn-group">
                      {isRunning ? (
                        <>
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            onClick={() => onStop(inst)}
                            disabled={isBusy}
                            aria-label={t('dashboard.ariaStop', { name: inst.name })}
                          >
                            <StopIcon />
                            <span>{t('dashboard.btnStop')}</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn--sm"
                            onClick={() => onRestart(inst)}
                            disabled={isBusy}
                            aria-label={t('dashboard.ariaRestart', { name: inst.name })}
                          >
                            <RefreshIcon />
                            <span>{t('dashboard.btnRestart')}</span>
                          </button>
                        </>
                      ) : isStarting ? (
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          onClick={() => onStop(inst)}
                          disabled={isBusy}
                          aria-label={t('dashboard.ariaCancelStart', { name: inst.name })}
                        >
                          <StopIcon />
                          <span>{t('dashboard.btnCancelStart')}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => onStart(inst)}
                          disabled={isStartDisabled}
                          aria-label={t('dashboard.ariaStart', { name: inst.name })}
                        >
                          <PlayIcon />
                          <span>{t('dashboard.btnStart')}</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => onOpenInstance(inst.id)}
                    >
                      {t('dashboard.btnManage')}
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
