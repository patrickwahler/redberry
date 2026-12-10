import { useState } from 'preact/hooks';
import { useI18n } from '../i18n';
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
  const { lang, t } = useI18n();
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
      setLocalError(err instanceof Error ? err.message : t('ram.stopFailed'));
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
      setLocalError(err instanceof Error ? err.message : t('ram.retryFailed'));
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
      title={t('ram.title')}
      titleId="ram-overload-title"
      footer={
        <>
          <button type="button" className="btn" onClick={handleClose}>
            {t('common.close')}
          </button>
          {targetInstanceId && (
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleRetry}
              disabled={retrying}
            >
              <PlayIcon />
              {retrying
                ? t('ram.starting')
                : t('ram.retryStart', { name: targetInstanceName || targetInstanceId })}
            </button>
          )}
        </>
      }
    >
      <div className="alert alert--error" role="alert">
        <div className="alert__body">
          <AlertIcon />
          <div className="alert__content">
            <strong>{t('ram.alertTitle')}</strong>
            <span>{payload.reason}</span>
            {payload.suggested_action && <span>{payload.suggested_action}</span>}
          </div>
        </div>
      </div>

      {d && (
        <div className="instance-stats">
          <div className="instance-stat">
            <span className="instance-stat__label">{t('ram.required')}</span>
            <span className="instance-stat__val">{formatMB(d.required_mb, lang)}</span>
          </div>
          <div className="instance-stat">
            <span className="instance-stat__label">{t('ram.safeFree')}</span>
            <span className="instance-stat__val">
              {formatMB(d.max_safe_allocatable_mb, lang)}
            </span>
          </div>
          <div className="instance-stat">
            <span className="instance-stat__label">{t('ram.osBuffer')}</span>
            <span className="instance-stat__val">{formatMB(d.buffer_mb, lang)}</span>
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
          <h3 id="running-instances-heading">{t('ram.runningHeading')}</h3>
          <p className="form-hint">{t('ram.runningHint')}</p>
          <ul className="ram-running-list">
            {remainingRunning.map((inst) => (
              <li key={inst.id} className="ram-running-item">
                <div>
                  <strong>{inst.name}</strong>
                  <div className="form-hint">
                    {t('ram.usesRam', { ram: formatMB(inst.ram_mb, lang) })}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  onClick={() => handleStop(inst.id)}
                  disabled={stoppingId === inst.id}
                >
                  <StopIcon />
                  {stoppingId === inst.id ? t('ram.stopping') : t('ram.stop')}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="form-hint">{t('ram.noRunning')}</p>
      )}
    </Dialog>
  );
}
