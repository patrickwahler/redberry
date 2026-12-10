import type { Language, TranslateFn } from '../i18n';
import type { EngineType, InstanceStatus, InstanceView } from '../types/api';

function formatDecimal(val: number, lang: Language): string {
  const str = val.toFixed(1);
  return lang === 'de' ? str.replace('.', ',') : str;
}

export function formatNumber1(val: number, lang: Language = 'de'): string {
  if (!Number.isFinite(val)) return '0';
  return formatDecimal(val, lang);
}

export function formatMB(mb: number, lang: Language = 'de'): string {
  if (!Number.isFinite(mb) || mb < 0) return '0 MB';
  if (mb >= 1024) {
    return `${formatDecimal(mb / 1024, lang)} GB`;
  }
  return `${Math.round(mb)} MB`;
}

export function formatBytes(bytes: number, lang: Language = 'de'): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let val = bytes;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  const formatted = idx === 0 ? String(Math.round(val)) : formatDecimal(val, lang);
  return `${formatted} ${units[idx]}`;
}

export function formatUptime(seconds: number, lang: Language = 'de'): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return lang === 'de' ? '0 Min.' : '0m';
  }
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);

  const parts: string[] = [];
  if (lang === 'de') {
    if (days > 0) parts.push(`${days} T`);
    if (hours > 0) parts.push(`${hours} Std.`);
    if (mins > 0 || parts.length === 0) parts.push(`${mins} Min.`);
  } else {
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (mins > 0 || parts.length === 0) parts.push(`${mins}m`);
  }
  return parts.join(' ');
}

export function formatDateTime(iso: string, lang: Language = 'de'): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export function formatTime(iso: string, lang: Language = 'de'): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(d);
}

export function slugifyId(name: string): string {
  return name
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 39);
}

export function suggestNextPort(instances: InstanceView[]): number {
  const used = new Set(instances.map((i) => i.port));
  let port = 25565;
  while (used.has(port) && port < 65535) {
    port += 1;
  }
  return port;
}

export function statusLabel(
  status: InstanceStatus,
  t: TranslateFn,
  downloadProgress?: number
): string {
  switch (status) {
    case 'running':
      return t('status.running');
    case 'stopped':
      return t('status.stopped');
    case 'starting':
      return t('status.starting');
    case 'stopping':
      return t('status.stopping');
    case 'downloading':
      return typeof downloadProgress === 'number' && downloadProgress > 0
        ? t('status.downloadingPct', { pct: downloadProgress })
        : t('status.downloading');
    case 'error':
      return t('status.error');
    default:
      return status;
  }
}

export function engineLabel(engine: EngineType): string {
  switch (engine) {
    case 'paper':
      return 'PaperMC';
    case 'purpur':
      return 'Purpur';
    case 'leaf':
      return 'Leaf';
    case 'fabric':
      return 'Fabric';
    case 'folia':
      return 'Folia';
    default:
      return 'Vanilla';
  }
}

export function getHostDisplay(): string {
  if (typeof window === 'undefined') return 'localhost';
  return window.location.hostname || 'localhost';
}
