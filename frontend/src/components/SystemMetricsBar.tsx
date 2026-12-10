import type { InstanceView, SystemMetrics } from '../types/api';
import { formatMB, formatUptime } from '../utils/format';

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
  const allocatedMB = instances
    .filter((i) => i.runtime.status === 'running' || i.runtime.status === 'starting')
    .reduce((sum, i) => sum + i.ram_mb, 0);

  if (!metrics) {
    return (
      <section aria-label="Systemleistung" className="metrics-grid">
        <div className="metric-card">
          <span className="metric-card__top">Systemdaten</span>
          <span className="metric-card__value">Wird geladen…</span>
        </div>
      </section>
    );
  }

  const cpuPct = Math.min(100, Math.max(0, Math.round(metrics.cpu_percent)));
  const ramPct = Math.min(100, Math.max(0, Math.round(metrics.ram_used_percent)));
  const diskPct = Math.min(100, Math.max(0, Math.round(metrics.disk_used_percent)));

  return (
    <section aria-label="Systemleistung" className="metrics-grid">
      <article className="metric-card">
        <div className="metric-card__top">
          <span>CPU-Auslastung</span>
          <span>{metrics.arch}</span>
        </div>
        <div className="metric-card__value">{cpuPct} %</div>
        <progress
          className={progressVariant(cpuPct)}
          value={cpuPct}
          max={100}
          aria-label={`CPU-Auslastung ${cpuPct} Prozent`}
        />
        <span className="metric-card__sub">{metrics.platform}</span>
      </article>

      <article className="metric-card">
        <div className="metric-card__top">
          <span>Arbeitsspeicher</span>
          <span>{ramPct} %</span>
        </div>
        <div className="metric-card__value">
          {formatMB(metrics.ram_used_mb)} / {formatMB(metrics.ram_total_mb)}
        </div>
        <progress
          className={progressVariant(ramPct)}
          value={ramPct}
          max={100}
          aria-label={`Arbeitsspeicher ${ramPct} Prozent belegt`}
        />
        <span className="metric-card__sub">
          Zugewiesen: {formatMB(allocatedMB)} · Frei: {formatMB(metrics.ram_available_mb)}
        </span>
      </article>

      <article className="metric-card">
        <div className="metric-card__top">
          <span>CPU-Temperatur</span>
          <span>Sensor</span>
        </div>
        <div className="metric-card__value">
          {typeof metrics.cpu_temp_c === 'number'
            ? `${metrics.cpu_temp_c.toFixed(1).replace('.', ',')} °C`
            : 'Nicht verfügbar'}
        </div>
        <span className="metric-card__sub">
          {typeof metrics.cpu_temp_c === 'number'
            ? metrics.cpu_temp_c >= 75
              ? 'Erhöht — Kühlung prüfen'
              : 'Normalbereich'
            : 'Nur auf Linux / Raspberry Pi'}
        </span>
      </article>

      <article className="metric-card">
        <div className="metric-card__top">
          <span>Speicherplatz</span>
          <span>{diskPct} %</span>
        </div>
        <div className="metric-card__value">
          {metrics.disk_used_gb.toFixed(1).replace('.', ',')} /{' '}
          {metrics.disk_total_gb.toFixed(1).replace('.', ',')} GB
        </div>
        <progress
          className={progressVariant(diskPct)}
          value={diskPct}
          max={100}
          aria-label={`Speicherplatz ${diskPct} Prozent belegt`}
        />
        <span className="metric-card__sub">
          Frei: {metrics.disk_free_gb.toFixed(1).replace('.', ',')} GB
        </span>
      </article>

      <article className="metric-card">
        <div className="metric-card__top">
          <span>Host-Laufzeit</span>
          <span>{metrics.os}</span>
        </div>
        <div className="metric-card__value">{formatUptime(metrics.uptime_seconds)}</div>
        <span className="metric-card__sub">
          {instances.filter((i) => i.runtime.status === 'running').length} von {instances.length}{' '}
          Instanzen aktiv
        </span>
      </article>
    </section>
  );
}
