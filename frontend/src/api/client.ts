import type {
  AddonInstallResponse,
  AddonItem,
  AddonListResponse,
  AddonSearchResponse,
  AppSettings,
  AuthStatus,
  Backup,
  ChangelogResponse,
  CreateInstanceInput,
  EngineType,
  HealthResponse,
  InstanceView,
  InsufficientRAMPayload,
  ListType,
  NetworkInfo,
  PropertySchema,
  SystemMetrics,
  UpdateHostnameResponse,
  UpdateInstanceInput,
  UpdaterApplyResult,
  UpdaterStatus,
  VersionList,
  WorldImportResult,
} from '../types/api';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export class InsufficientRAMError extends ApiError {
  payload: InsufficientRAMPayload;

  constructor(payload: InsufficientRAMPayload) {
    super(409, payload.reason || payload.error || 'Nicht genügend Arbeitsspeicher verfügbar.', 'INSUFFICIENT_RAM');
    this.name = 'InsufficientRAMError';
    this.payload = payload;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers);

  if (method !== 'GET' && method !== 'HEAD') {
    headers.set('X-RedBerry-Request', '1');
    if (options.body && !headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }
  }

  const res = await fetch(path, {
    ...options,
    method,
    headers,
    credentials: 'same-origin',
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }

  if (!res.ok) {
    const obj = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
    if (res.status === 409 && obj.code === 'INSUFFICIENT_RAM') {
      throw new InsufficientRAMError(obj as unknown as InsufficientRAMPayload);
    }
    const msg =
      typeof obj.error === 'string' && obj.error.trim()
        ? obj.error
        : `Anfrage fehlgeschlagen (HTTP ${res.status})`;
    const code = typeof obj.code === 'string' ? obj.code : undefined;
    throw new ApiError(res.status, msg, code);
  }

  return data as T;
}

export const api = {
  // Health & System
  getHealth: () => request<HealthResponse>('/api/health'),
  getMetrics: () => request<SystemMetrics>('/api/system/metrics'),
  getNetworkInfo: () => request<NetworkInfo>('/api/system/network'),
  getChangelog: (forceRefresh = false) =>
    request<ChangelogResponse>(
      forceRefresh ? '/api/system/changelog?refresh=true' : '/api/system/changelog'
    ),
  updateHostname: (hostname: string) =>
    request<UpdateHostnameResponse>('/api/system/hostname', {
      method: 'PUT',
      body: JSON.stringify({ hostname }),
    }),
  getSettings: () => request<AppSettings>('/api/settings'),
  updateSettings: (body: { system_ram_buffer_mb?: number; theme?: string }) =>
    request<AppSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  // Auth
  getAuthStatus: () => request<AuthStatus>('/api/auth/status'),
  setupAuth: (username: string, password: string) =>
    request<AuthStatus>('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  login: (username: string, password: string) =>
    request<AuthStatus>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () =>
    request<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),
  disableAuth: (password: string) =>
    request<AuthStatus>('/api/auth/disable', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  // Versions
  getVersions: (engine: EngineType, snapshots = false) =>
    request<VersionList>(
      `/api/versions?engine=${encodeURIComponent(engine)}&snapshots=${snapshots ? 'true' : 'false'}`
    ),

  // Instances
  listInstances: () => request<InstanceView[]>('/api/instances'),
  getInstance: (id: string) => request<InstanceView>(`/api/instances/${encodeURIComponent(id)}`),
  createInstance: (input: CreateInstanceInput) =>
    request<InstanceView>('/api/instances', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateInstance: (id: string, input: UpdateInstanceInput) =>
    request<InstanceView>(`/api/instances/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  deleteInstance: (id: string) =>
    request<{ deleted: boolean }>(`/api/instances/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  startInstance: (id: string) =>
    request<InstanceView>(`/api/instances/${encodeURIComponent(id)}/start`, {
      method: 'POST',
    }),
  stopInstance: (id: string) =>
    request<InstanceView>(`/api/instances/${encodeURIComponent(id)}/stop`, {
      method: 'POST',
    }),
  restartInstance: (id: string) =>
    request<InstanceView>(`/api/instances/${encodeURIComponent(id)}/restart`, {
      method: 'POST',
    }),
  sendCommand: (id: string, command: string) =>
    request<{ sent: boolean }>(`/api/instances/${encodeURIComponent(id)}/command`, {
      method: 'POST',
      body: JSON.stringify({ command }),
    }),

  // Minecraft Properties & Lists
  getPropertiesSchema: () => request<PropertySchema[]>('/api/minecraft/properties-schema'),
  getProperties: (id: string) =>
    request<Record<string, string>>(`/api/instances/${encodeURIComponent(id)}/properties`),
  updateProperties: (id: string, updates: Record<string, string>) =>
    request<Record<string, string>>(`/api/instances/${encodeURIComponent(id)}/properties`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),
  getList: <T = unknown[]>(id: string, type: ListType) =>
    request<T>(`/api/instances/${encodeURIComponent(id)}/lists/${encodeURIComponent(type)}`),
  updateList: <T = unknown[]>(id: string, type: ListType, entries: T) =>
    request<T>(`/api/instances/${encodeURIComponent(id)}/lists/${encodeURIComponent(type)}`, {
      method: 'PUT',
      body: JSON.stringify(entries),
    }),

  // Addons (Plugins & Mods)
  listAddons: (id: string) =>
    request<AddonListResponse>(`/api/instances/${encodeURIComponent(id)}/addons`),
  uploadAddon: (id: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<AddonItem>(`/api/instances/${encodeURIComponent(id)}/addons/upload`, {
      method: 'POST',
      body: form,
    });
  },
  toggleAddon: (id: string, filename: string) =>
    request<AddonItem>(
      `/api/instances/${encodeURIComponent(id)}/addons/${encodeURIComponent(filename)}/toggle`,
      { method: 'POST' }
    ),
  deleteAddon: (id: string, filename: string) =>
    request<{ deleted: boolean }>(
      `/api/instances/${encodeURIComponent(id)}/addons/${encodeURIComponent(filename)}`,
      { method: 'DELETE' }
    ),
  searchAddons: (id: string, query: string, limit = 12) =>
    request<AddonSearchResponse>(
      `/api/instances/${encodeURIComponent(id)}/addons/search?q=${encodeURIComponent(query)}&limit=${limit}`
    ),
  installAddon: (id: string, projectId: string) =>
    request<AddonInstallResponse>(`/api/instances/${encodeURIComponent(id)}/addons/install`, {
      method: 'POST',
      body: JSON.stringify({ project_id: projectId }),
    }),

  // Backups
  listBackups: (id: string) =>
    request<Backup[]>(`/api/instances/${encodeURIComponent(id)}/backups`),
  createBackup: (id: string) =>
    request<Backup>(`/api/instances/${encodeURIComponent(id)}/backups`, {
      method: 'POST',
    }),
  restoreBackup: (id: string, backupId: string) =>
    request<{ restored: boolean }>(
      `/api/instances/${encodeURIComponent(id)}/backups/${encodeURIComponent(backupId)}/restore`,
      { method: 'POST' }
    ),
  deleteBackup: (id: string, backupId: string) =>
    request<{ deleted: boolean }>(
      `/api/instances/${encodeURIComponent(id)}/backups/${encodeURIComponent(backupId)}`,
      { method: 'DELETE' }
    ),
  importWorld: (id: string, file: File, createBackup = true) => {
    const form = new FormData();
    form.append('create_backup', createBackup ? 'true' : 'false');
    form.append('file', file);
    return request<WorldImportResult>(
      `/api/instances/${encodeURIComponent(id)}/world/import?create_backup=${createBackup ? 'true' : 'false'}`,
      {
        method: 'POST',
        body: form,
      }
    );
  },

  // OTA Updater (gracefully handles 404/501/503 when updater service is not active)
  getUpdaterStatus: async (forceRefresh = false): Promise<UpdaterStatus> => {
    const query = forceRefresh ? '?refresh=true' : '';
    try {
      return await request<UpdaterStatus>(`/api/updater/status${query}`);
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.status === 404 || err.status === 501 || err.status === 503)
      ) {
        let currentVersion = 'dev';
        try {
          const health = await api.getHealth();
          currentVersion = health.version || 'dev';
        } catch {
          // ignore
        }
        return {
          current_version: currentVersion,
          update_available: false,
          can_self_update: false,
          reason:
            'Der automatische OTA-Updater ist in dieser Daemon-Instanz derzeit nicht verfügbar.',
        };
      }
      throw err;
    }
  },
  applyUpdate: () =>
    request<UpdaterApplyResult>('/api/updater/apply', {
      method: 'POST',
    }),
};
