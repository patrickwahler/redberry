import { useEffect, useRef, useState } from 'preact/hooks';
import { api } from '../../api/client';
import type { ConsoleLine, InstanceView } from '../../types/api';
import { formatMB, formatTime, formatUptime } from '../../utils/format';

interface ConsoleTabProps {
  instance: InstanceView;
}

const MAX_LINES = 600;

export function ConsoleTab({ instance }: ConsoleTabProps) {
  const [lines, setLines] = useState<ConsoleLine[]>([]);
  const [autoScroll, setAutoScroll] = useState(true);
  const [connected, setConnected] = useState(false);
  const [command, setCommand] = useState('');
  const [sending, setSending] = useState(false);
  const [cmdError, setCmdError] = useState<string | null>(null);
  const outputRef = useRef<HTMLDivElement>(null);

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

  const handleSendCommand = async (e: Event) => {
    e.preventDefault();
    const trimmed = command.trim();
    if (!trimmed) return;
    setSending(true);
    setCmdError(null);
    try {
      await api.sendCommand(instance.id, trimmed);
      setCommand('');
    } catch (err) {
      setCmdError(err instanceof Error ? err.message : 'Befehl konnte nicht gesendet werden.');
    } finally {
      setSending(false);
    }
  };

  const isRunning =
    instance.runtime.status === 'running' || instance.runtime.status === 'starting';

  return (
    <div className="tab-panel">
      <div className="instance-stats" aria-label="Live-Instanzmetriken">
        <div className="instance-stat">
          <span className="instance-stat__label">CPU</span>
          <span className="instance-stat__val">{instance.runtime.cpu_percent.toFixed(1)} %</span>
        </div>
        <div className="instance-stat">
          <span className="instance-stat__label">RAM (belegt / max)</span>
          <span className="instance-stat__val">
            {formatMB(instance.runtime.ram_used_mb)} / {formatMB(instance.ram_mb)}
          </span>
        </div>
        <div className="instance-stat">
          <span className="instance-stat__label">Spieler · Laufzeit</span>
          <span className="instance-stat__val">
            {instance.runtime.players_online} online · {formatUptime(instance.runtime.uptime_seconds)}
          </span>
        </div>
      </div>

      {instance.runtime.status === 'downloading' && (
        <div className="card">
          <div className="inline-row inline-row--between">
            <strong>Server-JAR wird heruntergeladen…</strong>
            <span>{instance.runtime.download_progress} %</span>
          </div>
          <progress
            className="rb-progress"
            value={instance.runtime.download_progress}
            max={100}
            aria-label={`Download-Fortschritt ${instance.runtime.download_progress} Prozent`}
          />
        </div>
      )}

      {instance.runtime.last_error && (
        <div className="alert alert--error" role="alert">
          <span>Letzter Fehler: {instance.runtime.last_error}</span>
        </div>
      )}

      <div className="console-toolbar">
        <div className="stream-indicator" role="status" aria-live="polite">
          <span
            className={connected ? 'stream-dot' : 'stream-dot stream-dot--offline'}
            aria-hidden="true"
          />
          <span>{connected ? 'Live-Konsole verbunden' : 'Verbindung wird aufgebaut…'}</span>
        </div>

        <div className="inline-row">
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll((e.target as HTMLInputElement).checked)}
            />
            <span>Auto-Scroll</span>
          </label>
          <button type="button" className="btn btn--sm" onClick={() => setLines([])}>
            Ansicht leeren
          </button>
        </div>
      </div>

      <div
        ref={outputRef}
        className="console-output"
        role="log"
        aria-label="Live Server-Konsole"
        aria-live="polite"
        aria-relevant="additions"
        tabIndex={0}
      >
        {lines.length === 0 ? (
          <span className="console-line__time">
            Noch keine Konsolenausgabe vorhanden. Starte den Server, um Live-Logs zu sehen.
          </span>
        ) : (
          lines.map((entry, idx) => (
            <div key={`${entry.timestamp}-${idx}`} className="console-line">
              <span className="console-line__time">{formatTime(entry.timestamp)}</span>
              <span className="console-line__text">{entry.line}</span>
            </div>
          ))
        )}
      </div>

      <form className="console-form" onSubmit={handleSendCommand}>
        <label htmlFor="console-cmd-input" className="sr-only">
          Server-Befehl eingeben
        </label>
        <input
          id="console-cmd-input"
          type="text"
          className="form-input"
          value={command}
          onInput={(e) => setCommand((e.target as HTMLInputElement).value)}
          placeholder={
            isRunning
              ? 'Befehl eingeben (z. B. list, say Hallo, op Spielername)…'
              : 'Server muss laufen, um Befehle zu senden'
          }
          disabled={!isRunning || sending}
        />
        <button
          type="submit"
          className="btn btn--primary"
          disabled={!isRunning || sending || !command.trim()}
        >
          {sending ? 'Sendet…' : 'Senden'}
        </button>
      </form>

      {cmdError && (
        <div className="alert alert--error" role="alert">
          <span>{cmdError}</span>
        </div>
      )}
    </div>
  );
}
