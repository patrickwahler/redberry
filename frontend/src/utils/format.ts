import type { EngineType, InstanceStatus, InstanceView } from '../types/api';

export function formatMB(mb: number): string {
  if (!Number.isFinite(mb) || mb < 0) return '0 MB';
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(1).replace('.', ',')} GB`;
  }
  return `${Math.round(mb)} MB`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let val = bytes;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  const formatted = idx === 0 ? String(Math.round(val)) : val.toFixed(1).replace('.', ',');
  return `${formatted} ${units[idx]}`;
}

export function formatUptime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0 Min.';
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);

  const parts: string[] = [];
  if (days > 0) parts.push(`${days} T`);
  if (hours > 0) parts.push(`${hours} Std.`);
  if (mins > 0 || parts.length === 0) parts.push(`${mins} Min.`);
  return parts.join(' ');
}

export function formatDateTime(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export function formatTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('de-DE', {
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

export function statusLabel(status: InstanceStatus, downloadProgress?: number): string {
  switch (status) {
    case 'running':
      return 'Läuft';
    case 'stopped':
      return 'Gestoppt';
    case 'starting':
      return 'Startet…';
    case 'stopping':
      return 'Stoppt…';
    case 'downloading':
      return typeof downloadProgress === 'number' && downloadProgress > 0
        ? `Lädt herunter (${downloadProgress} %)`
        : 'Lädt herunter…';
    case 'error':
      return 'Fehler';
    default:
      return status;
  }
}

export function engineLabel(engine: EngineType): string {
  return engine === 'paper' ? 'PaperMC' : 'Vanilla';
}

export function getHostDisplay(): string {
  if (typeof window === 'undefined') return 'localhost';
  return window.location.hostname || 'localhost';
}
