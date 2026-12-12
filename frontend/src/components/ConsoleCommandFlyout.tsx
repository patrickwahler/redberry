import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  COMMAND_CATEGORIES,
  MINECRAFT_COMMANDS,
  type CommandCategory,
} from '../data/minecraftCommands';
import { useI18n, type TranslationKey } from '../i18n';
import { getCommandText } from '../i18n/commands';
import { CloseIcon, PlayIcon, SearchIcon, TerminalIcon } from './Icons';

interface ConsoleCommandFlyoutProps {
  isRunning: boolean;
  sending: boolean;
  onInsertCommand: (cmd: string) => void;
  onRunCommand: (cmd: string) => void;
}

const CATEGORY_LABEL_KEY: Record<CommandCategory, TranslationKey> = {
  all: 'console.cmdPaletteCatAll',
  time: 'console.cmdPaletteCatTime',
  weather: 'console.cmdPaletteCatWeather',
  gameplay: 'console.cmdPaletteCatGameplay',
  players: 'console.cmdPaletteCatPlayers',
  server: 'console.cmdPaletteCatServer',
};

export function ConsoleCommandFlyout({
  isRunning,
  sending,
  onInsertCommand,
  onRunCommand,
}: ConsoleCommandFlyoutProps) {
  const { lang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CommandCategory>('all');

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const closeAndFocusTrigger = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!open) return;

    requestAnimationFrame(() => {
      searchRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAndFocusTrigger();
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (rootRef.current && target && !rootRef.current.contains(target)) {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open, closeAndFocusTrigger]);

  const enrichedCommands = useMemo(
    () =>
      MINECRAFT_COMMANDS.map((preset) => {
        const text = getCommandText(lang, preset.id);
        return {
          ...preset,
          title: text.title,
          description: text.description,
        };
      }),
    [lang]
  );

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedCommands.filter((item) => {
      if (category !== 'all' && item.category !== category) {
        return false;
      }
      if (!q) return true;
      return (
        item.command.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [enrichedCommands, category, query]);

  const handleInsert = (cmd: string) => {
    setOpen(false);
    onInsertCommand(cmd);
  };

  const handleRun = (cmd: string) => {
    setOpen(false);
    onRunCommand(cmd);
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  };

  return (
    <div ref={rootRef} className="cmd-flyout-anchor">
      <button
        ref={triggerRef}
        type="button"
        className="btn cmd-flyout-trigger"
        aria-expanded={open}
        aria-controls="console-cmd-flyout"
        aria-haspopup="dialog"
        onClick={() => setOpen((prev) => !prev)}
      >
        <TerminalIcon />
        <span>{t('console.cmdPaletteBtn')}</span>
      </button>

      {open && (
        <div
          id="console-cmd-flyout"
          className="cmd-flyout"
          role="dialog"
          aria-labelledby="cmd-flyout-title"
          aria-describedby="cmd-flyout-subtitle"
        >
          <div className="cmd-flyout__header">
            <div className="cmd-flyout__heading">
              <h2 id="cmd-flyout-title" className="cmd-flyout__title">
                {t('console.cmdPaletteTitle')}
              </h2>
              <p id="cmd-flyout-subtitle" className="cmd-flyout__subtitle">
                {t('console.cmdPaletteSubtitle')}
              </p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--icon"
              aria-label={t('console.cmdPaletteClose')}
              onClick={closeAndFocusTrigger}
            >
              <CloseIcon />
            </button>
          </div>

          <div className="cmd-flyout__controls">
            <div className="cmd-flyout__search-wrap">
              <label htmlFor="cmd-flyout-search" className="sr-only">
                {t('console.cmdPaletteSearchLabel')}
              </label>
              <SearchIcon className="icon icon--sm cmd-flyout__search-icon" />
              <input
                ref={searchRef}
                id="cmd-flyout-search"
                type="search"
                className="form-input cmd-flyout__search-input"
                value={query}
                onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
                placeholder={t('console.cmdPaletteSearchPlaceholder')}
              />
            </div>

            <div
              className="pill-bar"
              role="group"
              aria-label={t('console.cmdPaletteCatAria')}
            >
              {COMMAND_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className="pill-btn"
                  aria-pressed={category === cat}
                  onClick={() => setCategory(cat)}
                >
                  {t(CATEGORY_LABEL_KEY[cat])}
                </button>
              ))}
            </div>

            <div className="cmd-flyout__meta-bar">
              <span className="cmd-flyout__count" role="status" aria-live="polite">
                {t('console.cmdPaletteCount', {
                  shown: filteredCommands.length,
                  total: MINECRAFT_COMMANDS.length,
                })}
              </span>
              {!isRunning && (
                <span className="cmd-flyout__offline-note">
                  {t('console.cmdPaletteStoppedHint')}
                </span>
              )}
            </div>
          </div>

          <div className="cmd-flyout__list">
            {filteredCommands.length === 0 ? (
              <p className="cmd-flyout__empty">{t('console.cmdPaletteEmpty')}</p>
            ) : (
              filteredCommands.map((preset) => (
                <article key={preset.id} className="cmd-flyout__item">
                  <div className="cmd-flyout__item-info">
                    <div className="cmd-flyout__item-top">
                      <code className="cmd-flyout__code">{preset.command}</code>
                      {preset.hasPlaceholder && (
                        <span className="cmd-flyout__badge cmd-flyout__badge--placeholder">
                          {t('console.cmdPalettePlaceholderBadge')}
                        </span>
                      )}
                      {preset.engineNote === 'plugins' && (
                        <span className="cmd-flyout__badge cmd-flyout__badge--plugins">
                          {t('console.cmdPalettePluginsBadge')}
                        </span>
                      )}
                    </div>
                    <strong className="cmd-flyout__item-title">{preset.title}</strong>
                    <p className="cmd-flyout__item-desc">{preset.description}</p>
                  </div>

                  <div className="cmd-flyout__item-actions">
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => handleInsert(preset.command)}
                    >
                      {t('console.cmdPaletteInsert')}
                    </button>
                    {!preset.hasPlaceholder && (
                      <button
                        type="button"
                        className="btn btn--sm btn--primary"
                        disabled={!isRunning || sending}
                        onClick={() => handleRun(preset.command)}
                      >
                        <PlayIcon />
                        <span>{t('console.cmdPaletteRun')}</span>
                      </button>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
