import { useI18n } from '../i18n';
import type { InstanceView, SystemMetrics } from '../types/api';
import { formatMB, formatNumber1, formatUptime } from '../utils/format';

interface SystemMetricsBarProps {
  metrics: SystemMetrics | null;
  instances: InstanceView[];
}

function progressVariant(pct: number): string {
  if (pct >= 85) return 'rb-progress rb-progress--error';
  if (pct >= 70) return 'rb-progress rb-progress--warn';
  return 'rb-progress rb-progress--ok';
}

export function SystemMetricsBar({ metrics, instances }: SystemMetricsBarProps) {
  const { lang, t } = useI18n();

  const allocatedMB = instances
    .filter((i) => i.runtime.status === 'running' || i.runtime.status === 'starting')
    .reduce((sum, i) => sum + i.ram_mb, 0);

  if (!metrics) {
    return (
      <section aria-label={t('metrics.sectionLabel')} className="metrics-grid">
        <div className="metric-card">
          <span className="metric-card__top">{t('metrics.loadingTitle')}</span>
          <span className="metric-card__value">{t('metrics.loadingValue')}</span>
        </div>
      </section>
    );
  }

  const cpuPct = Math.min(100, Math.max(0, Math.round(metrics.cpu_percent)));
  const ramPct = Math.min(100, Math.max(0, Math.round(metrics.ram_used_percent)));
  const diskPct = Math.min(100, Math.max(0, Math.round(metrics.disk_used_percent)));
  const runningCount = instances.filter((i) => i.runtime.status === 'running').length;
  const isWarmingUp = instances.some(
    (i) =>
      i.runtime.status === 'starting' ||
      (i.runtime.status === 'running' && i.runtime.uptime_seconds < 180)
  );
  const cpuProgressClass =
    isWarmingUp && cpuPct >= 85 ? 'rb-progress rb-progress--warn' : progressVariant(cpuPct);

  return (
    <section aria-label={t('metrics.sectionLabel')} className="metrics-grid">
      <article className="metric-card">
        <div className="metric-card__top">
          <span>{t('metrics.cpuTitle')}</span>
          <span>{metrics.arch}</span>
        </div>
        <div className="metric-card__value">{cpuPct} %</div>
        <progress
          className={cpuProgressClass}
          value={cpuPct}
          max={100}
          aria-label={t('metrics.cpuAria', { pct: cpuPct })}
        />
        <span
          className={isWarmingUp ? 'metric-card__sub metric-card__sub--info' : 'metric-card__sub'}
          title={t('metrics.cpuWarmup')}
        >
          {isWarmingUp ? t('metrics.cpuWarmup') : metrics.platform}
        </span>
      </article>

      <article className="metric-card">
        <div className="metric-card__top">
          <span>{t('metrics.ramTitle')}</span>
          <span>{ramPct} %</span>
        </div>
        <div className="metric-card__value">
          {formatMB(metrics.ram_used_mb, lang)} / {formatMB(metrics.ram_total_mb, lang)}
        </div>
        <progress
          className={progressVariant(ramPct)}
          value={ramPct}
          max={100}
          aria-label={t('metrics.ramAria', { pct: ramPct })}
        />
        <span className="metric-card__sub">
          {t('metrics.ramSub', {
            allocated: formatMB(allocatedMB, lang),
            free: formatMB(metrics.ram_available_mb, lang),
          })}
        </span>
      </article>

      <article className="metric-card">
        <div className="metric-card__top">
          <span>{t('metrics.tempTitle')}</span>
          <span>{t('metrics.tempSensor')}</span>
        </div>
        <div className="metric-card__value">
          {typeof metrics.cpu_temp_c === 'number'
            ? `${formatNumber1(metrics.cpu_temp_c, lang)} °C`
            : t('metrics.tempUnavailable')}
        </div>
        <span className="metric-card__sub">
          {typeof metrics.cpu_temp_c === 'number'
            ? metrics.cpu_temp_c >= 75
              ? t('metrics.tempHigh')
              : t('metrics.tempNormal')
            : t('metrics.tempLinuxOnly')}
        </span>
      </article>

      <article className="metric-card">
        <div className="metric-card__top">
          <span>{t('metrics.diskTitle')}</span>
          <span>{diskPct} %</span>
        </div>
        <div className="metric-card__value">
          {formatNumber1(metrics.disk_used_gb, lang)} / {formatNumber1(metrics.disk_total_gb, lang)}{' '}
          GB
        </div>
        <progress
          className={progressVariant(diskPct)}
          value={diskPct}
          max={100}
          aria-label={t('metrics.diskAria', { pct: diskPct })}
        />
        <span className="metric-card__sub">
          {t('metrics.diskFree', { free: formatNumber1(metrics.disk_free_gb, lang) })}
        </span>
      </article>

      <article className="metric-card">
        <div className="metric-card__top">
          <span>{t('metrics.uptimeTitle')}</span>
          <span>{metrics.os}</span>
        </div>
        <div className="metric-card__value">{formatUptime(metrics.uptime_seconds, lang)}</div>
        <span className="metric-card__sub">
          {t('metrics.uptimeSub', { running: runningCount, total: instances.length })}
        </span>
      </article>
    </section>
  );
}
