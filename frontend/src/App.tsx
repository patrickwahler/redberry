import { useCallback, useEffect, useState } from 'preact/hooks';
import { api, InsufficientRAMError } from './api/client';
import { CreateInstanceDialog } from './components/CreateInstanceDialog';
import { Layout } from './components/Layout';
import { RamOverloadDialog } from './components/RamOverloadDialog';
import type {
  AuthStatus,
  InstanceView,
  InsufficientRAMPayload,
  SystemMetrics,
  SystemStreamPayload,
} from './types/api';
import {
  applyTheme,
  getInitialTheme,
  subscribeSystemTheme,
  type ThemeMode,
} from './utils/theme';
import { DashboardView } from './views/DashboardView';
import { InstanceDetailView } from './views/InstanceDetailView';
import { LoginView } from './views/LoginView';
import { SettingsView } from './views/SettingsView';

interface RamDialogState {
  payload: InsufficientRAMPayload;
  instanceId: string;
  instanceName: string;
}

function getCurrentPath(): string {
  return window.location.pathname || '/';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [path, setPath] = useState<string>(() => getCurrentPath());
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [appVersion, setAppVersion] = useState('v0.1');

  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [instances, setInstances] = useState<InstanceView[]>([]);
  const [streamConnected, setStreamConnected] = useState(false);

  const [busyInstanceId, setBusyInstanceId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [ramDialog, setRamDialog] = useState<RamDialogState | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  // Apply theme & listen to system preference changes
  useEffect(() => {
    applyTheme(theme, false);
  }, [theme]);

  useEffect(() => {
    return subscribeSystemTheme((next) => setTheme(next));
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      return next;
    });
  };

  // Client-side routing
  useEffect(() => {
    const onPopState = () => setPath(getCurrentPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
    }
    setPath(nextPath);
    setGlobalError(null);
    requestAnimationFrame(() => {
      const main = document.getElementById('main-content');
      main?.focus();
    });
  }, []);

  // Update page title on route change
  useEffect(() => {
    if (path === '/settings') {
      document.title = 'Einstellungen & Updates — RedBerry';
    } else if (path.startsWith('/instances/')) {
      const id = decodeURIComponent(path.slice('/instances/'.length));
      const found = instances.find((i) => i.id === id);
      document.title = found ? `${found.name} — RedBerry` : 'Instanz — RedBerry';
    } else {
      document.title = 'Dashboard — RedBerry Minecraft Manager';
    }
  }, [path, instances]);

  // Initial auth & health check
  useEffect(() => {
    Promise.all([
      api.getAuthStatus(),
      api.getHealth().catch(() => null),
    ])
      .then(([auth, health]) => {
        setAuthStatus(auth);
        if (health?.version) {
          setAppVersion(health.version);
        }
      })
      .catch(() => {
        setAuthStatus({ enabled: false, authenticated: true });
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const isAuthorized = Boolean(authStatus && (!authStatus.enabled || authStatus.authenticated));

  const fetchSnapshot = useCallback(async () => {
    try {
      const [m, list] = await Promise.all([api.getMetrics(), api.listInstances()]);
      setMetrics(m);
      setInstances(list);
    } catch {
      // ignore background poll failures
    }
  }, []);

  // Real-time SSE stream with automatic fallback polling
  useEffect(() => {
    if (!isAuthorized) return;

    fetchSnapshot();

    let pollTimer: number | undefined;
    const startPolling = () => {
      if (pollTimer !== undefined) return;
      pollTimer = window.setInterval(fetchSnapshot, 4000);
    };
    const stopPolling = () => {
      if (pollTimer !== undefined) {
        window.clearInterval(pollTimer);
        pollTimer = undefined;
      }
    };

    let es: EventSource | null = null;
    if (typeof EventSource !== 'undefined') {
      es = new EventSource('/api/system/stream', { withCredentials: true });
      es.onopen = () => {
        setStreamConnected(true);
        stopPolling();
      };
      es.onerror = () => {
        setStreamConnected(false);
        startPolling();
      };
      es.addEventListener('snapshot', (evt: MessageEvent) => {
        try {
          const payload = JSON.parse(evt.data) as SystemStreamPayload;
          if (payload.metrics) setMetrics(payload.metrics);
          if (Array.isArray(payload.instances)) setInstances(payload.instances);
        } catch {
          // ignore malformed payload
        }
      });
    } else {
      startPolling();
    }

    return () => {
      stopPolling();
      es?.close();
    };
  }, [isAuthorized, fetchSnapshot]);

  const announce = useCallback((msg: string) => {
    setAnnouncement('');
    requestAnimationFrame(() => setAnnouncement(msg));
  }, []);

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setAuthStatus((prev) =>
      prev ? { ...prev, authenticated: false } : { enabled: true, authenticated: false }
    );
  };

  const handleStart = async (inst: InstanceView) => {
    setBusyInstanceId(inst.id);
    setGlobalError(null);
    try {
      const updated = await api.startInstance(inst.id);
      setInstances((prev) => prev.map((i) => (i.id === inst.id ? updated : i)));
      announce(`Instanz ${inst.name} wird gestartet.`);
    } catch (err) {
      if (err instanceof InsufficientRAMError) {
        setRamDialog({
          payload: err.payload,
          instanceId: inst.id,
          instanceName: inst.name,
        });
      } else {
        setGlobalError(err instanceof Error ? err.message : 'Instanz konnte nicht gestartet werden.');
      }
    } finally {
      setBusyInstanceId(null);
    }
  };

  const handleStopById = async (id: string) => {
    setBusyInstanceId(id);
    setGlobalError(null);
    try {
      const updated = await api.stopInstance(id);
      setInstances((prev) => prev.map((i) => (i.id === id ? updated : i)));
      announce(`Instanz ${updated.name || id} wurde gestoppt.`);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Instanz konnte nicht gestoppt werden.');
      throw err;
    } finally {
      setBusyInstanceId(null);
    }
  };

  const handleStop = (inst: InstanceView) => {
    handleStopById(inst.id).catch(() => {});
  };

  const handleRestart = async (inst: InstanceView) => {
    setBusyInstanceId(inst.id);
    setGlobalError(null);
    try {
      const updated = await api.restartInstance(inst.id);
      setInstances((prev) => prev.map((i) => (i.id === inst.id ? updated : i)));
      announce(`Instanz ${inst.name} wird neu gestartet.`);
    } catch (err) {
      if (err instanceof InsufficientRAMError) {
        setRamDialog({
          payload: err.payload,
          instanceId: inst.id,
          instanceName: inst.name,
        });
      } else {
        setGlobalError(err instanceof Error ? err.message : 'Neustart fehlgeschlagen.');
      }
    } finally {
      setBusyInstanceId(null);
    }
  };

  const handleRetryStart = async (id: string) => {
    const updated = await api.startInstance(id);
    setInstances((prev) => prev.map((i) => (i.id === id ? updated : i)));
    announce(`Instanz ${updated.name || id} wird gestartet.`);
  };

  if (authLoading || !authStatus) {
    return (
      <div className="auth-page" role="status" aria-live="polite">
        <p>RedBerry wird geladen…</p>
      </div>
    );
  }

  if (authStatus.enabled && !authStatus.authenticated) {
    return (
      <LoginView
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onLoggedIn={(nextStatus) => {
          setAuthStatus(nextStatus);
          navigate('/');
        }}
      />
    );
  }

  const instanceMatch = path.startsWith('/instances/')
    ? decodeURIComponent(path.slice('/instances/'.length))
    : null;
  const activeInstance = instanceMatch
    ? instances.find((i) => i.id === instanceMatch)
    : undefined;

  return (
    <Layout
      currentPath={path}
      onNavigate={navigate}
      theme={theme}
      onToggleTheme={handleToggleTheme}
      authStatus={authStatus}
      onLogout={handleLogout}
      streamConnected={streamConnected}
      appVersion={appVersion}
    >
      {/* Screen reader live announcement region */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {globalError && (
        <div className="alert alert--error" role="alert">
          <span>{globalError}</span>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setGlobalError(null)}
          >
            Schließen
          </button>
        </div>
      )}

      {path === '/settings' ? (
        <SettingsView
          authStatus={authStatus}
          onAuthChanged={setAuthStatus}
          onLogout={handleLogout}
          onAnnounce={announce}
        />
      ) : instanceMatch !== null ? (
        <InstanceDetailView
          instance={activeInstance}
          busy={busyInstanceId === instanceMatch}
          onBack={() => navigate('/')}
          onStart={handleStart}
          onStop={handleStop}
          onRestart={handleRestart}
          onUpdated={(updated) =>
            setInstances((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
          }
          onDeleted={() => {
            setInstances((prev) => prev.filter((i) => i.id !== instanceMatch));
            navigate('/');
          }}
          onAnnounce={announce}
        />
      ) : (
        <DashboardView
          metrics={metrics}
          instances={instances}
          authStatus={authStatus}
          busyInstanceId={busyInstanceId}
          onStart={handleStart}
          onStop={handleStop}
          onRestart={handleRestart}
          onOpenInstance={(id) => navigate(`/instances/${encodeURIComponent(id)}`)}
          onOpenCreate={() => setCreateOpen(true)}
          onNavigateSettings={() => navigate('/settings')}
        />
      )}

      <CreateInstanceDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        instances={instances}
        metrics={metrics}
        onCreated={(created) => {
          setInstances((prev) => [...prev, created]);
          announce(`Instanz ${created.name} wurde erstellt.`);
        }}
      />

      <RamOverloadDialog
        payload={ramDialog?.payload ?? null}
        targetInstanceId={ramDialog?.instanceId ?? null}
        targetInstanceName={ramDialog?.instanceName ?? null}
        onClose={() => setRamDialog(null)}
        onStopInstance={handleStopById}
        onRetryStart={handleRetryStart}
      />
    </Layout>
  );
}
