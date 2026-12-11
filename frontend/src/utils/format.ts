import type { Lang, TranslateFn } from '../i18n';
import type { EngineType, InstanceStatus, InstanceView } from '../types/api';

const INTL_LOCALES: Record<Lang, string> = {
  en: 'en-US',
  de: 'de-DE',
  it: 'it-IT',
  es: 'es-ES',
  ru: 'ru-RU',
  fr: 'fr-FR',
  pt: 'pt-BR',
  pl: 'pl-PL',
  ja: 'ja-JP',
  zh: 'zh-CN',
  tr: 'tr-TR',
};

const UPTIME_UNITS: Record<Lang, { d: string; h: string; m: string }> = {
  en: { d: 'd', h: 'h', m: 'm' },
  de: { d: ' T', h: ' Std.', m: ' Min.' },
  it: { d: 'g', h: 'h', m: 'm' },
  es: { d: 'd', h: 'h', m: 'm' },
  ru: { d: ' д', h: ' ч', m: ' м' },
  fr: { d: 'j', h: 'h', m: 'min' },
  pt: { d: 'd', h: 'h', m: 'm' },
  pl: { d: 'd', h: 'g', m: 'm' },
  ja: { d: '日', h: '時間', m: '分' },
  zh: { d: '天', h: '小时', m: '分钟' },
  tr: { d: 'g', h: 'sa', m: 'dk' },
};

function getLocale(lang: Lang): string {
  return INTL_LOCALES[lang] ?? 'en-US';
}

function formatDecimal(val: number, lang: Lang): string {
  return new Intl.NumberFormat(getLocale(lang), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(val);
}

function formatInteger(val: number, lang: Lang): string {
  return new Intl.NumberFormat(getLocale(lang), {
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function formatNumber1(val: number, lang: Lang = 'en'): string {
  if (!Number.isFinite(val)) return '0';
  return formatDecimal(val, lang);
}

export function formatCompactNumber(val: number, lang: Lang = 'en'): string {
  if (!Number.isFinite(val) || val < 0) return '0';
  try {
    return new Intl.NumberFormat(getLocale(lang), {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(val);
  } catch {
    return formatInteger(val, lang);
  }
}

export function formatMB(mb: number, lang: Lang = 'en'): string {
  if (!Number.isFinite(mb) || mb < 0) return '0 MB';
  if (mb >= 1024) {
    return `${formatDecimal(mb / 1024, lang)} GB`;
  }
  return `${formatInteger(mb, lang)} MB`;
}

export function formatBytes(bytes: number, lang: Lang = 'en'): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let val = bytes;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  const formatted = idx === 0 ? formatInteger(val, lang) : formatDecimal(val, lang);
  return `${formatted} ${units[idx]}`;
}

export function formatUptime(seconds: number, lang: Lang = 'en'): string {
  const u = UPTIME_UNITS[lang] ?? UPTIME_UNITS.en;
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return `0${u.m}`;
  }
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}${u.d}`);
  if (hours > 0) parts.push(`${hours}${u.h}`);
  if (mins > 0 || parts.length === 0) parts.push(`${mins}${u.m}`);
  return parts.join(' ');
}

export function formatDateTime(iso: string, lang: Lang = 'en'): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(getLocale(lang), {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export function formatTime(iso: string, lang: Lang = 'en'): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(getLocale(lang), {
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
