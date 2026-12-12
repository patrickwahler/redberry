import { useEffect, useRef, useState } from 'preact/hooks';
import { api } from '../../api/client';
import { ConsoleCommandFlyout } from '../../components/ConsoleCommandFlyout';
import { useI18n } from '../../i18n';
import type { ConsoleLine, InstanceView } from '../../types/api';
import { formatMB, formatNumber1, formatTime, formatUptime } from '../../utils/format';

interface ConsoleTabProps {
  instance: InstanceView;
}

const MAX_LINES = 600;

export function ConsoleTab({ instance }: ConsoleTabProps) {
  const { lang, t } = useI18n();
  const [lines, setLines] = useState<ConsoleLine[]>([]);
  const [autoScroll, setAutoScroll] = useState(true);
  const [connected, setConnected] = useState(false);
  const [command, setCommand] = useState('');
  const [sending, setSending] = useState(false);
  const [cmdError, setCmdError] = useState<string | null>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLines([]);
    const es = new EventSource(
      `/api/instances/${encodeURIComponent(instance.id)}/console`,
      { withCredentials: true }
    );

    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false);

    const onLine = (evt: MessageEvent) => {
      try {
        const entry = JSON.parse(evt.data) as ConsoleLine;
        setLines((prev) => {
          const next = [...prev, entry];
          return next.length > MAX_LINES ? next.slice(next.length - MAX_LINES) : next;
        });
      } catch {
        // ignore malformed line
      }
    };

    es.addEventListener('line', onLine);
    return () => {
      es.removeEventListener('line', onLine);
      es.close();
    };
  }, [instance.id]);

  useEffect(() => {
    if (autoScroll && outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines, autoScroll]);

  const executeCommand = async (raw: string, clearInput: boolean) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setSending(true);
    setCmdError(null);
    try {
      await api.sendCommand(instance.id, trimmed);
      if (clearInput) {
        setCommand('');
      }
    } catch (err) {
      setCmdError(err instanceof Error ? err.message : t('console.sendError'));
    } finally {
      setSending(false);
    }
  };

  const handleSendCommand = async (e: Event) => {
    e.preventDefault();
    await executeCommand(command, true);
  };

  const handleInsertCommand = (cmd: string) => {
    setCommand(cmd);
    setCmdError(null);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      const placeholderMatch = /<[^>]+>/.exec(cmd);
      if (placeholderMatch && placeholderMatch.index !== undefined) {
        el.setSelectionRange(
          placeholderMatch.index,
          placeholderMatch.index + placeholderMatch[0].length
        );
      } else {
        el.setSelectionRange(cmd.length, cmd.length);
      }
    });
  };

  const handleRunCommand = (cmd: string) => {
    void executeCommand(cmd, false);
  };

  const isRunning =
    instance.runtime.status === 'running' || instance.runtime.status === 'starting';

  return (
    <div className="tab-panel">
      <div className="instance-stats" aria-label={t('console.metricsAria')}>
        <div className="instance-stat">
          <span className="instance-stat__label">{t('console.cpu')}</span>
          <span className="instance-stat__val">
            {formatNumber1(instance.runtime.cpu_percent, lang)} %
          </span>
        </div>
        <div className="instance-stat">
          <span className="instance-stat__label">{t('console.ram')}</span>
          <span className="instance-stat__val">
            {formatMB(instance.runtime.ram_used_mb, lang)} / {formatMB(instance.ram_mb, lang)}
          </span>
        </div>
        <div className="instance-stat">
          <span className="instance-stat__label">{t('console.playersUptime')}</span>
          <span className="instance-stat__val">
            {t('console.online', { count: instance.runtime.players_online })} ·{' '}
            {formatUptime(instance.runtime.uptime_seconds, lang)}
          </span>
        </div>
      </div>

      {instance.runtime.status === 'downloading' && (
        <div className="card">
          <div className="inline-row inline-row--between">
            <strong>{t('console.downloadingJar')}</strong>
            <span>{instance.runtime.download_progress} %</span>
          </div>
          <progress
            className="rb-progress"
            value={instance.runtime.download_progress}
            max={100}
            aria-label={t('console.downloadAria', { pct: instance.runtime.download_progress })}
          />
        </div>
      )}

      {instance.runtime.last_error && (
        <div className="alert alert--error" role="alert">
          <span>{t('console.lastError', { error: instance.runtime.last_error })}</span>
        </div>
      )}

      <div className="console-toolbar">
        <div className="stream-indicator" role="status" aria-live="polite">
          <span
            className={connected ? 'stream-dot' : 'stream-dot stream-dot--offline'}
            aria-hidden="true"
          />
          <span>{connected ? t('console.connected') : t('console.connecting')}</span>
        </div>

        <div className="inline-row">
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll((e.target as HTMLInputElement).checked)}
            />
            <span>{t('console.autoScroll')}</span>
          </label>
          <button type="button" className="btn btn--sm" onClick={() => setLines([])}>
            {t('console.clearView')}
          </button>
        </div>
      </div>

      <div
        ref={outputRef}
        className="console-output"
        role="log"
        aria-label={t('console.logAria')}
        aria-live="polite"
        aria-relevant="additions"
        tabIndex={0}
      >
        {lines.length === 0 ? (
          <span className="console-line__time">{t('console.empty')}</span>
        ) : (
          lines.map((entry, idx) => (
            <div key={`${entry.timestamp}-${idx}`} className="console-line">
              <span className="console-line__time">{formatTime(entry.timestamp, lang)}</span>
              <span className="console-line__text">{entry.line}</span>
            </div>
          ))
        )}
      </div>

      <div className="console-input-area">
        <ConsoleCommandFlyout
          isRunning={isRunning}
          sending={sending}
          onInsertCommand={handleInsertCommand}
          onRunCommand={handleRunCommand}
        />
        <form className="console-form" onSubmit={handleSendCommand}>
          <label htmlFor="console-cmd-input" className="sr-only">
            {t('console.cmdLabel')}
          </label>
          <input
            ref={inputRef}
            id="console-cmd-input"
            type="text"
            className="form-input"
            value={command}
            onInput={(e) => setCommand((e.target as HTMLInputElement).value)}
            placeholder={
              isRunning ? t('console.cmdPlaceholderRunning') : t('console.cmdPlaceholderStopped')
            }
            disabled={!isRunning || sending}
          />
          <button
            type="submit"
            className="btn btn--primary"
            disabled={!isRunning || sending || !command.trim()}
          >
            {sending ? t('console.sending') : t('console.send')}
          </button>
        </form>
      </div>

      {cmdError && (
        <div className="alert alert--error" role="alert">
          <span>{cmdError}</span>
        </div>
      )}
    </div>
  );
}
