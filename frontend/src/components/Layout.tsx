import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { AuthStatus } from '../types/api';
import type { ThemeMode } from '../utils/theme';
import {
  BerryIcon,
  CloseIcon,
  LogoutIcon,
  MenuIcon,
  MoonIcon,
  ServerIcon,
  SettingsIcon,
  SunIcon,
} from './Icons';

interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  authStatus: AuthStatus;
  onLogout: () => void;
  streamConnected: boolean;
  appVersion: string;
  children: ComponentChildren;
}

export function Layout({
  currentPath,
  onNavigate,
  theme,
  onToggleTheme,
  authStatus,
  onLogout,
  streamConnected,
  appVersion,
  children,
}: LayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [drawerOpen]);

  const handleLinkClick = (e: MouseEvent, path: string) => {
    e.preventDefault();
    setDrawerOpen(false);
    onNavigate(path);
  };

  const isDashboard = currentPath === '/' || currentPath.startsWith('/instances/');
  const isSettings = currentPath === '/settings';

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Zum Hauptinhalt springen
      </a>

      <header className="app-header">
        <div className="app-header__left">
          <button
            type="button"
            className="btn btn--ghost btn--icon mobile-menu-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label="Navigationsmenü öffnen"
            aria-expanded={drawerOpen}
            aria-controls="primary-sidebar"
          >
            <MenuIcon />
          </button>

          <a
            href="/"
            className="brand-link"
            onClick={(e) => handleLinkClick(e, '/')}
          >
            <span className="brand-mark">
              <BerryIcon />
            </span>
            <span>RedBerry</span>
            <span className="brand-tag">Minecraft Manager</span>
          </a>
        </div>

        <div className="app-header__right">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Zum hellen Design wechseln' : 'Zum dunklen Design wechseln'
            }
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            <span>{theme === 'dark' ? 'Hell' : 'Dunkel'}</span>
          </button>

          {authStatus.enabled && authStatus.authenticated && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onLogout}
              aria-label="Abmelden"
            >
              <LogoutIcon />
              <span>Abmelden</span>
            </button>
          )}
        </div>
      </header>

      <div className="app-body">
        <div
          className={drawerOpen ? 'sidebar-backdrop sidebar-backdrop--open' : 'sidebar-backdrop'}
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />

        <aside
          id="primary-sidebar"
          className={drawerOpen ? 'app-sidebar app-sidebar--open' : 'app-sidebar'}
          aria-label="Hauptnavigation"
        >
          <div className="sidebar-header">
            <span className="brand-link">
              <span className="brand-mark">
                <BerryIcon />
              </span>
              <span>RedBerry</span>
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--icon"
              onClick={() => setDrawerOpen(false)}
              aria-label="Navigationsmenü schließen"
            >
              <CloseIcon />
            </button>
          </div>

          <nav aria-label="Bereiche">
            <p className="sidebar-section-title">Verwaltung</p>
            <ul className="sidebar-nav__list">
              <li>
                <a
                  href="/"
                  className="sidebar-nav__link"
                  aria-current={isDashboard ? 'page' : undefined}
                  onClick={(e) => handleLinkClick(e, '/')}
                >
                  <ServerIcon />
                  <span>Dashboard & Instanzen</span>
                </a>
              </li>
              <li>
                <a
                  href="/settings"
                  className="sidebar-nav__link"
                  aria-current={isSettings ? 'page' : undefined}
                  onClick={(e) => handleLinkClick(e, '/settings')}
                >
                  <SettingsIcon />
                  <span>Einstellungen & Updates</span>
                </a>
              </li>
            </ul>
          </nav>

          <div className="sidebar-footer">
            <div className="stream-indicator" role="status" aria-live="polite">
              <span
                className={streamConnected ? 'stream-dot' : 'stream-dot stream-dot--offline'}
                aria-hidden="true"
              />
              <span>{streamConnected ? 'Live-Verbindung aktiv' : 'Polling-Modus aktiv'}</span>
            </div>
            {authStatus.enabled && authStatus.username && (
              <span>Angemeldet als {authStatus.username}</span>
            )}
            <span>RedBerry {appVersion}</span>
          </div>
        </aside>

        <main id="main-content" className="app-main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
