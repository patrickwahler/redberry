import { useCallback, useEffect, useState } from 'preact/hooks';
import { api, InsufficientRAMError } from './api/client';
import { ConfirmDialog } from './components/ConfirmDialog';
import { CreateInstanceDialog } from './components/CreateInstanceDialog';
import { Layout } from './components/Layout';
import { RamOverloadDialog } from './components/RamOverloadDialog';
import { useI18n } from './i18n';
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
import { ChangelogView } from './views/ChangelogView';
import { DashboardView } from './views/DashboardView';
import { HelpView } from './views/HelpView';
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
  const { t } = useI18n();
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [path, setPath] = useState<string>(() => getCurrentPath());
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [appVersion, setAppVersion] = useState('v0.1');
  const [availableUpdate, setAvailableUpdate] = useState<string | null>(null);

  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [instances, setInstances] = useState<InstanceView[]>([]);
  const [streamConnected, setStreamConnected] = useState(false);

  const [busyInstanceId, setBusyInstanceId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [ramDialog, setRamDialog] = useState<RamDialogState | null>(null);
  const [restartTarget, setRestartTarget] = useState<InstanceView | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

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

  useEffect(() => {
    if (path === '/settings') {
      document.title = t('title.settings');
    } else if (path === '/help') {
      document.title = t('title.help');
    } else if (path === '/changelog') {
      document.title = t('title.changelog');
    } else if (path.startsWith('/instances/')) {
      const id = decodeURIComponent(path.slice('/instances/'.length));
      const found = instances.find((i) => i.id === id);
      document.title = found
        ? t('title.instance', { name: found.name })
        : t('title.instanceFallback');
    } else {
      document.title = t('title.dashboard');
    }
  }, [path, instances, t]);

  useEffect(() => {
    Promise.all([api.getAuthStatus(), api.getHealth().catch(() => null)])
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

  useEffect(() => {
    if (!isAuthorized) return;
    let active = true;
    const checkUpdate = () => {
      api
        .getUpdaterStatus(false)
        .then((status) => {
          if (!active) return;
          if (status.update_available && status.latest_version) {
            setAvailableUpdate(status.latest_version);
          } else {
            setAvailableUpdate(null);
          }
        })
        .catch(() => {
          // ignore offline / rate-limit errors silently in header check
        });
    };
    checkUpdate();
    const timer = window.setInterval(checkUpdate, 30 * 60 * 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [isAuthorized]);

  const fetchSnapshot = useCallback(async () => {
    try {
      const [m, list] = await Promise.all([api.getMetrics(), api.listInstances()]);
      setMetrics(m);
      setInstances(list);
    } catch {
      // ignore background poll failures
    }
  }, []);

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
      announce(t('app.announceStarting', { name: inst.name }));
    } catch (err) {
      if (err instanceof InsufficientRAMError) {
        setRamDialog({
          payload: err.payload,
          instanceId: inst.id,
          instanceName: inst.name,
        });
      } else {
        setGlobalError(err instanceof Error ? err.message : t('app.errStart'));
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
      announce(t('app.announceStopped', { name: updated.name || id }));
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : t('app.errStop'));
      throw err;
    } finally {
      setBusyInstanceId(null);
    }
  };

  const handleStop = (inst: InstanceView) => {
    handleStopById(inst.id).catch(() => {});
  };

  const requestRestart = (inst: InstanceView) => {
    setRestartTarget(inst);
  };

  const handleConfirmRestart = async () => {
    if (!restartTarget) return;
    const inst = restartTarget;
    setBusyInstanceId(inst.id);
    setGlobalError(null);
    try {
      const updated = await api.restartInstance(inst.id);
      setInstances((prev) => prev.map((i) => (i.id === inst.id ? updated : i)));
      announce(t('app.announceRestarting', { name: inst.name }));
      setRestartTarget(null);
    } catch (err) {
      setRestartTarget(null);
      if (err instanceof InsufficientRAMError) {
        setRamDialog({
          payload: err.payload,
          instanceId: inst.id,
          instanceName: inst.name,
        });
      } else {
        setGlobalError(err instanceof Error ? err.message : t('app.errRestart'));
      }
    } finally {
      setBusyInstanceId(null);
    }
  };

  const handleRetryStart = async (id: string) => {
    const updated = await api.startInstance(id);
    setInstances((prev) => prev.map((i) => (i.id === id ? updated : i)));
    announce(t('app.announceStarting', { name: updated.name || id }));
  };

  if (authLoading || !authStatus) {
    return (
      <div className="auth-page" role="status" aria-live="polite">
        <p>{t('app.loading')}</p>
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
  const activeRestartTarget = restartTarget
    ? (instances.find((i) => i.id === restartTarget.id) ?? restartTarget)
    : null;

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
      availableUpdate={availableUpdate}
    >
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
            {t('common.close')}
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
      ) : path === '/help' ? (
        <HelpView />
      ) : path === '/changelog' ? (
        <ChangelogView
          currentVersion={appVersion}
          availableUpdate={availableUpdate}
          onNavigateSettings={() => navigate('/settings')}
        />
      ) : instanceMatch !== null ? (
        <InstanceDetailView
          instance={activeInstance}
          busy={busyInstanceId === instanceMatch}
          onBack={() => navigate('/')}
          onStart={handleStart}
          onStop={handleStop}
          onRestart={requestRestart}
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
          onRestart={requestRestart}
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
          announce(t('app.announceCreated', { name: created.name }));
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

      <ConfirmDialog
        open={Boolean(activeRestartTarget)}
        title={t('restart.confirmTitle')}
        description={
          activeRestartTarget
            ? activeRestartTarget.runtime.players_online > 0
              ? t('restart.confirmDescPlayers', {
                  name: activeRestartTarget.name,
                  count: activeRestartTarget.runtime.players_online,
                })
              : t('restart.confirmDesc', { name: activeRestartTarget.name })
            : ''
        }
        confirmLabel={t('restart.confirmBtn')}
        danger
        busy={Boolean(activeRestartTarget && busyInstanceId === activeRestartTarget.id)}
        onConfirm={handleConfirmRestart}
        onCancel={() => setRestartTarget(null)}
      />
    </Layout>
  );
}
