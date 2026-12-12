import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { useI18n } from '../i18n';
import type { AuthStatus } from '../types/api';
import type { ThemeMode } from '../utils/theme';
import { DotGridBackground } from './DotGridBackground';
import {
  BookIcon,
  CloseIcon,
  HistoryIcon,
  LogoutIcon,
  MenuIcon,
  MoonIcon,
  ServerIcon,
  SettingsIcon,
  SunIcon,
} from './Icons';
import { LanguageSwitcher } from './LanguageSwitcher';

interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  authStatus: AuthStatus;
  onLogout: () => void;
  streamConnected: boolean;
  appVersion: string;
  availableUpdate?: string | null;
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
  availableUpdate = null,
  children,
}: LayoutProps) {
  const { t } = useI18n();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleToggleMenu = () => {
    if (window.innerWidth >= 960) {
      setSidebarCollapsed((prev) => !prev);
    } else {
      setDrawerOpen((prev) => !prev);
    }
  };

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
  const isHelp = currentPath === '/help';
  const isChangelog = currentPath === '/changelog';

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        {t('nav.skipToContent')}
      </a>

      <header className="app-header">
        <div className="app-header__left">
          <button
            type="button"
            className="btn btn--ghost btn--icon menu-toggle-btn"
            onClick={handleToggleMenu}
            aria-label={t('nav.openMenu')}
            aria-expanded={drawerOpen || !sidebarCollapsed}
            aria-controls="primary-sidebar"
          >
            <MenuIcon />
          </button>

          <a href="/" className="brand-link" onClick={(e) => handleLinkClick(e, '/')}>
            <span className="brand-mark">
              <img src="/logo.png" alt="" className="brand-mark__img" width={30} height={30} />
            </span>
            <span>{t('app.name')}</span>
            <span className="brand-tag">{t('app.tagline')}</span>
          </a>
        </div>

        <div className="app-header__right">
          {availableUpdate && (
            <a
              href="/settings"
              className="header-update-pill"
              onClick={(e) => handleLinkClick(e, '/settings')}
              aria-label={t('nav.updateAvailableAria', { version: availableUpdate })}
            >
              <span className="header-update-pill__dot" aria-hidden="true" />
              <span>{t('nav.updateAvailable', { version: availableUpdate })}</span>
            </a>
          )}

          <LanguageSwitcher />

          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? t('theme.switchToLight') : t('theme.switchToDark')
            }
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            <span>{theme === 'dark' ? t('theme.light') : t('theme.dark')}</span>
          </button>

          {authStatus.enabled && authStatus.authenticated && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onLogout}
              aria-label={t('common.logout')}
            >
              <LogoutIcon />
              <span>{t('common.logout')}</span>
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
          className={
            drawerOpen
              ? 'app-sidebar app-sidebar--open'
              : sidebarCollapsed
                ? 'app-sidebar app-sidebar--collapsed'
                : 'app-sidebar'
          }
          aria-label={t('nav.mainNav')}
        >
          <div className="sidebar-header">
            <span className="brand-link">
              <span className="brand-mark">
                <img src="/logo.png" alt="" className="brand-mark__img" width={30} height={30} />
              </span>
              <span>{t('app.name')}</span>
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--icon"
              onClick={() => setDrawerOpen(false)}
              aria-label={t('nav.closeMenu')}
            >
              <CloseIcon />
            </button>
          </div>

          <nav aria-label={t('nav.sections')}>
            <p className="sidebar-section-title">{t('nav.management')}</p>
            <ul className="sidebar-nav__list">
              <li>
                <a
                  href="/"
                  className="sidebar-nav__link"
                  aria-current={isDashboard ? 'page' : undefined}
                  onClick={(e) => handleLinkClick(e, '/')}
                >
                  <ServerIcon />
                  <span>{t('nav.dashboard')}</span>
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
                  <span>{t('nav.settings')}</span>
                </a>
              </li>
              <li>
                <a
                  href="/help"
                  className="sidebar-nav__link"
                  aria-current={isHelp ? 'page' : undefined}
                  onClick={(e) => handleLinkClick(e, '/help')}
                >
                  <BookIcon />
                  <span>{t('nav.help')}</span>
                </a>
              </li>
              <li>
                <a
                  href="/changelog"
                  className="sidebar-nav__link"
                  aria-current={isChangelog ? 'page' : undefined}
                  onClick={(e) => handleLinkClick(e, '/changelog')}
                >
                  <HistoryIcon />
                  <span>{t('nav.changelog')}</span>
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
              <span>{streamConnected ? t('nav.liveConnected') : t('nav.pollingMode')}</span>
            </div>
            {authStatus.enabled && authStatus.username && (
              <span>{t('nav.loggedInAs', { username: authStatus.username })}</span>
            )}
            <span>RedBerry {appVersion}</span>
            <div className="sidebar-credits">
              <span>
                by{' '}
                <a
                  href="https://bitekenny.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  bitekenny
                </a>
              </span>
              <div className="sidebar-credits__links">
                <a
                  href="https://ko-fi.com/bitekenny"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ko-fi
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="https://github.com/patrickwahler/redberry"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </div>
            </div>
          </div>
        </aside>

        <div className="app-content-stage">
          <DotGridBackground theme={theme} />
          <main id="main-content" className="app-main" tabIndex={-1}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
