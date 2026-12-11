const STORAGE_KEY = 'redberry-theme';
type Theme = 'light' | 'dark';

function getPreferredTheme(): Theme {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme, toggleButton: HTMLButtonElement | null): void {
  document.documentElement.dataset.theme = theme;

  if (!toggleButton) return;

  const isDark = theme === 'dark';
  const ariaLight = toggleButton.dataset.ariaLight || 'Switch to light theme';
  const ariaDark = toggleButton.dataset.ariaDark || 'Switch to dark theme';
  const labelLight = toggleButton.dataset.labelLight || 'Light';
  const labelDark = toggleButton.dataset.labelDark || 'Dark';

  toggleButton.setAttribute('aria-pressed', String(isDark));
  toggleButton.setAttribute('aria-label', isDark ? ariaLight : ariaDark);

  const labelEl = toggleButton.querySelector<HTMLElement>('[data-theme-label]');
  if (labelEl) {
    labelEl.textContent = isDark ? labelLight : labelDark;
  }
}

function initTheme(): void {
  const toggleButton = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  const initialTheme = getPreferredTheme();
  applyTheme(initialTheme, toggleButton);

  toggleButton?.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const next: Theme = current === 'dark' ? 'light' : 'dark';
    window.localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next, toggleButton);
  });

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    if (!window.localStorage.getItem(STORAGE_KEY)) {
      applyTheme(event.matches ? 'dark' : 'light', toggleButton);
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTheme);
} else {
  initTheme();
}
