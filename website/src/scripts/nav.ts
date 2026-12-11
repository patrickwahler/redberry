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

function initSiteInteractions(): void {
  initNavigation();
  initCopyButtons();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSiteInteractions);
} else {
  initSiteInteractions();
}
