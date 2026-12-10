import { useState } from 'preact/hooks';
import type { InsufficientRAMPayload } from '../types/api';
import { formatMB } from '../utils/format';
import { Dialog } from './Dialog';
import { AlertIcon, PlayIcon, StopIcon } from './Icons';

interface RamOverloadDialogProps {
  payload: InsufficientRAMPayload | null;
  targetInstanceId: string | null;
  targetInstanceName: string | null;
  onClose: () => void;
  onStopInstance: (id: string) => Promise<void>;
  onRetryStart: (id: string) => Promise<void>;
}

export function RamOverloadDialog({
  payload,
  targetInstanceId,
  targetInstanceName,
  onClose,
  onStopInstance,
  onRetryStart,
}: RamOverloadDialogProps) {
  const [stoppingId, setStoppingId] = useState<string | null>(null);
  const [stoppedIds, setStoppedIds] = useState<string[]>([]);
  const [retrying, setRetrying] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!payload) return null;

  const remainingRunning = payload.running_instances.filter(
    (inst) => !stoppedIds.includes(inst.id)
  );

  const handleStop = async (id: string) => {
    setStoppingId(id);
    setLocalError(null);
    try {
      await onStopInstance(id);
      setStoppedIds((prev) => [...prev, id]);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Instanz konnte nicht gestoppt werden.');
    } finally {
      setStoppingId(null);
    }
  };

  const handleRetry = async () => {
    if (!targetInstanceId) return;
    setRetrying(true);
    setLocalError(null);
    try {
      await onRetryStart(targetInstanceId);
      setStoppedIds([]);
      onClose();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Start erneut fehlgeschlagen.');
    } finally {
      setRetrying(false);
    }
  };

  const handleClose = () => {
    setStoppedIds([]);
    setLocalError(null);
    onClose();
  };

  const d = payload.decision;

  return (
    <Dialog
      open={Boolean(payload)}
      onClose={handleClose}
      title="Nicht genügend Arbeitsspeicher (RAM-Guard)"
      titleId="ram-overload-title"
      footer={
        <>
          <button type="button" className="btn" onClick={handleClose}>
            Schließen
          </button>
          {targetInstanceId && (
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleRetry}
              disabled={retrying}
            >
              <PlayIcon />
              {retrying ? 'Startet…' : `${targetInstanceName || targetInstanceId} erneut starten`}
            </button>
          )}
        </>
      }
    >
      <div className="alert alert--error" role="alert">
        <div className="alert__body">
          <AlertIcon />
          <div className="alert__content">
            <strong>Start blockiert zum Schutz vor Systemabsturz (OOM)</strong>
            <span>{payload.reason}</span>
            {payload.suggested_action && <span>{payload.suggested_action}</span>}
          </div>
        </div>
      </div>

      {d && (
        <div className="instance-stats">
          <div className="instance-stat">
            <span className="instance-stat__label">Benötigt</span>
            <span className="instance-stat__val">{formatMB(d.required_mb)}</span>
          </div>
          <div className="instance-stat">
            <span className="instance-stat__label">Sicher frei</span>
            <span className="instance-stat__val">{formatMB(d.max_safe_allocatable_mb)}</span>
          </div>
          <div className="instance-stat">
            <span className="instance-stat__label">OS-Puffer</span>
            <span className="instance-stat__val">{formatMB(d.buffer_mb)}</span>
          </div>
        </div>
      )}

      {localError && (
        <div className="alert alert--warn" role="alert">
          <span>{localError}</span>
        </div>
      )}

      {remainingRunning.length > 0 ? (
        <section aria-labelledby="running-instances-heading">
          <h3 id="running-instances-heading">Aktuell laufende Instanzen</h3>
          <p className="form-hint">
            Stoppe eine laufende Instanz, um Arbeitsspeicher freizugeben, und versuche es anschließend erneut.
          </p>
          <ul className="ram-running-list">
            {remainingRunning.map((inst) => (
              <li key={inst.id} className="ram-running-item">
                <div>
                  <strong>{inst.name}</strong>
                  <div className="form-hint">Belegt {formatMB(inst.ram_mb)} RAM</div>
                </div>
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  onClick={() => handleStop(inst.id)}
                  disabled={stoppingId === inst.id}
                >
                  <StopIcon />
                  {stoppingId === inst.id ? 'Stoppt…' : 'Stoppen'}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="form-hint">
          Derzeit laufen keine weiteren Instanzen, die gestoppt werden könnten. Reduziere ggf. den zugewiesenen RAM in den Instanz-Optionen.
        </p>
      )}
    </Dialog>
  );
}
