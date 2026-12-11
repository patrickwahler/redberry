function initNavigation(): void {
  const toggleButton = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
  const nav = document.querySelector<HTMLElement>('[data-site-nav]');

  if (!toggleButton || !nav) return;

  const setOpen = (open: boolean) => {
    toggleButton.setAttribute('aria-expanded', String(open));
    nav.dataset.open = String(open);
  };

  toggleButton.addEventListener('click', () => {
    const isOpen = toggleButton.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleButton.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggleButton.focus();
    }
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      if (toggleButton.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
      }
    });
  });
}

function initCopyButtons(): void {
  const liveRegion = document.querySelector<HTMLElement>('[data-copy-status]');
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-copy-target]');

  const copySuccessMsg = liveRegion?.dataset.copySuccess || 'Command copied to clipboard.';
  const copyErrorMsg =
    liveRegion?.dataset.copyError || 'Copy failed. Please select and copy the text manually.';

  buttons.forEach((button) => {
    button.addEventListener('click', async () => {
      const targetId = button.dataset.copyTarget;
      if (!targetId) return;

      const target = document.getElementById(targetId);
      const text = target?.textContent?.trim();
      if (!text) return;

      const originalText = button.dataset.copyLabel || button.textContent || 'Copy';
      const copiedText = button.dataset.copiedLabel || 'Copied';

      try {
        await navigator.clipboard.writeText(text);
        button.textContent = copiedText;
        if (liveRegion) {
          liveRegion.textContent = copySuccessMsg;
        }
        window.setTimeout(() => {
          button.textContent = originalText;
        }, 2000);
      } catch {
        if (liveRegion) {
          liveRegion.textContent = copyErrorMsg;
        }
      }
    });
  });
}

function initLanguageDropdown(): void {
  const dropdown = document.querySelector<HTMLDetailsElement>('[data-lang-dropdown]');
  if (!dropdown) return;

  const summary = dropdown.querySelector<HTMLElement>('summary');

  document.addEventListener('click', (event) => {
    if (!dropdown.open) return;
    const target = event.target as Node | null;
    if (target && !dropdown.contains(target)) {
      dropdown.open = false;
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && dropdown.open) {
      dropdown.open = false;
      summary?.focus();
    }
  });
}

function initSiteInteractions(): void {
  initNavigation();
  initLanguageDropdown();
  initCopyButtons();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSiteInteractions);
} else {
  initSiteInteractions();
}
