import { useState } from 'preact/hooks';
import { api } from '../api/client';
import { BerryIcon, MoonIcon, SunIcon } from '../components/Icons';
import type { AuthStatus } from '../types/api';
import type { ThemeMode } from '../utils/theme';

interface LoginViewProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLoggedIn: (status: AuthStatus) => void;
}

export function LoginView({ theme, onToggleTheme, onLoggedIn }: LoginViewProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError('Bitte gib Benutzername und Passwort ein.');
      return;
    }

    setSubmitting(true);
    try {
      const status = await api.login(username.trim(), password);
      onLoggedIn(status);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Anmeldung fehlgeschlagen. Bitte Zugangsdaten prüfen.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <a href="#main-content" className="skip-link">
        Zum Anmeldeformular springen
      </a>
      <main id="main-content" className="auth-card" tabIndex={-1}>
        <div className="auth-card__theme-row">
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
        </div>

        <div className="auth-card__brand">
          <span className="brand-mark">
            <BerryIcon />
          </span>
          <div>
            <h1>RedBerry Anmeldung</h1>
            <p className="page-subtitle">Minecraft Server Manager</p>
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
              Benutzername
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
              Passwort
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
            {submitting ? 'Wird angemeldet…' : 'Anmelden'}
          </button>
        </form>
      </main>
    </div>
  );
}
