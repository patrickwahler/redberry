import { useState } from 'preact/hooks';
import { api } from '../api/client';
import { MoonIcon, SunIcon } from '../components/Icons';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useI18n } from '../i18n';
import type { AuthStatus } from '../types/api';
import type { ThemeMode } from '../utils/theme';

interface LoginViewProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLoggedIn: (status: AuthStatus) => void;
}

export function LoginView({ theme, onToggleTheme, onLoggedIn }: LoginViewProps) {
  const { t } = useI18n();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError(t('login.errorEmpty'));
      return;
    }

    setSubmitting(true);
    try {
      const status = await api.login(username.trim(), password);
      onLoggedIn(status);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('login.errorFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <a href="#main-content" className="skip-link">
        {t('nav.skipToLogin')}
      </a>
      <main id="main-content" className="auth-card" tabIndex={-1}>
        <div className="auth-card__theme-row">
          <div className="inline-row">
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
          </div>
        </div>

        <div className="auth-card__brand">
          <span className="brand-mark">
            <img src="/logo.jpg" alt="" className="brand-mark__img" width={32} height={32} />
          </span>
          <div>
            <h1>{t('login.title')}</h1>
            <p className="page-subtitle">{t('login.subtitle')}</p>
          </div>
        </div>

        {error && (
          <div className="alert alert--error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form className="dialog-body" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="login-username" className="form-label">
              {t('login.username')}
            </label>
            <input
              id="login-username"
              name="username"
              type="text"
              autoComplete="username"
              className="form-input"
              value={username}
              onInput={(e) => setUsername((e.target as HTMLInputElement).value)}
              required
              aria-required="true"
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password" className="form-label">
              {t('login.password')}
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="form-input"
              value={password}
              onInput={(e) => setPassword((e.target as HTMLInputElement).value)}
              required
              aria-required="true"
            />
          </div>

          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? t('login.submitting') : t('login.submit')}
          </button>
        </form>
      </main>
    </div>
  );
}
