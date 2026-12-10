function initTabs(): void {
  const tabContainers = document.querySelectorAll<HTMLElement>('[data-tabs]');

  tabContainers.forEach((container) => {
    const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const panels = Array.from(container.querySelectorAll<HTMLElement>('[role="tabpanel"]'));

    if (tabs.length === 0 || panels.length === 0) return;

    const activateTab = (nextIndex: number, moveFocus: boolean) => {
      tabs.forEach((tab, index) => {
        const isSelected = index === nextIndex;
        tab.setAttribute('aria-selected', String(isSelected));
        tab.tabIndex = isSelected ? 0 : -1;

        const panelId = tab.getAttribute('aria-controls');
        if (panelId) {
          const panel = document.getElementById(panelId);
          if (panel) {
            panel.hidden = !isSelected;
          }
        }
      });

      if (moveFocus) {
        tabs[nextIndex]?.focus();
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        activateTab(index, false);
      });

      tab.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          activateTab((index + 1) % tabs.length, true);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          activateTab((index - 1 + tabs.length) % tabs.length, true);
        } else if (event.key === 'Home') {
          event.preventDefault();
          activateTab(0, true);
        } else if (event.key === 'End') {
          event.preventDefault();
          activateTab(tabs.length - 1, true);
        }
      });
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTabs);
} else {
  initTabs();
}
