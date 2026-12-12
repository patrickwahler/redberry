import { useRef, useState } from 'preact/hooks';
import { ArrowLeftIcon, PlayIcon, RefreshIcon, StopIcon } from '../components/Icons';
import { useI18n, type TranslationKey } from '../i18n';
import type { InstanceView } from '../types/api';
import { engineLabel, getHostDisplay, statusLabel } from '../utils/format';
import { AddonsTab } from './tabs/AddonsTab';
import { BackupsTab } from './tabs/BackupsTab';
import { ConsoleTab } from './tabs/ConsoleTab';
import { ListsTab } from './tabs/ListsTab';
import { OptionsTab } from './tabs/OptionsTab';
import { PropertiesTab } from './tabs/PropertiesTab';

interface InstanceDetailViewProps {
  instance: InstanceView | undefined;
  busy: boolean;
  onBack: () => void;
  onStart: (inst: InstanceView) => void;
  onStop: (inst: InstanceView) => void;
  onRestart: (inst: InstanceView) => void;
  onUpdated: (inst: InstanceView) => void;
  onDeleted: () => void;
  onAnnounce: (msg: string) => void;
}

const TABS: Array<{ id: string; labelKey: TranslationKey }> = [
  { id: 'console', labelKey: 'detail.tabConsole' },
  { id: 'properties', labelKey: 'detail.tabProperties' },
  { id: 'lists', labelKey: 'detail.tabLists' },
  { id: 'addons', labelKey: 'detail.tabAddons' },
  { id: 'backups', labelKey: 'detail.tabBackups' },
  { id: 'options', labelKey: 'detail.tabOptions' },
];

export function InstanceDetailView({
  instance,
  busy,
  onBack,
  onStart,
  onStop,
  onRestart,
  onUpdated,
  onDeleted,
  onAnnounce,
}: InstanceDetailViewProps) {
  const { t } = useI18n();
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (!instance) {
    return (
      <section className="empty-state">
        <h1>{t('detail.notFoundTitle')}</h1>
        <p className="empty-state__desc">{t('detail.notFoundDesc')}</p>
        <button type="button" className="btn btn--primary" onClick={onBack}>
          <ArrowLeftIcon />
          <span>{t('common.backToDashboard')}</span>
        </button>
      </section>
    );
  }

  const st = instance.runtime.status;
  const isRunning = st === 'running';
  const isStarting = st === 'starting';
  const isStartDisabled = busy || st === 'stopping' || st === 'downloading';
  const isTransitioning = isStartDisabled || isStarting;

  const handleTabKeyDown = (e: KeyboardEvent, idx: number) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + TABS.length) % TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = TABS.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    setActiveIndex(nextIdx);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <>
      <div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onBack}>
          <ArrowLeftIcon />
          <span>{t('common.backToDashboard')}</span>
        </button>
      </div>

      <div className="page-header">
        <div className="page-header__title-group">
          <div className="inline-row">
            <h1 className="instance-title">
              {instance.icon && (
                <span className="instance-icon" aria-hidden="true">
                  {instance.icon}
                </span>
              )}
              <span>{instance.name}</span>
            </h1>
            <span className={`badge badge--${st}`}>
              {statusLabel(st, t, instance.runtime.download_progress)}
            </span>
          </div>
          <p className="page-subtitle">
            {engineLabel(instance.engine)} {instance.mc_version} ·{' '}
            <span className="mono">
              {getHostDisplay()}:{instance.port}
            </span>{' '}
            · ID: <span className="mono">{instance.id}</span>
          </p>
          {instance.notes && <p className="instance-notes">{instance.notes}</p>}
        </div>

        <div className="btn-group">
          {isRunning ? (
            <>
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => onStop(instance)}
                disabled={busy}
              >
                <StopIcon />
                <span>{t('detail.btnStop')}</span>
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onRestart(instance)}
                disabled={busy}
              >
                <RefreshIcon />
                <span>{t('detail.btnRestart')}</span>
              </button>
            </>
          ) : isStarting ? (
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => onStop(instance)}
              disabled={busy}
            >
              <StopIcon />
              <span>{t('detail.btnCancelStart')}</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onStart(instance)}
              disabled={isStartDisabled}
            >
              <PlayIcon />
              <span>{t('detail.btnStart')}</span>
            </button>
          )}
        </div>
      </div>

      <section aria-label={t('detail.sectionLabel')}>
        <div role="tablist" aria-label={t('detail.tablistLabel')} className="tabs-bar">
          {TABS.map((tab, idx) => (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={activeIndex === idx}
              aria-controls={`panel-${tab.id}`}
              tabIndex={activeIndex === idx ? 0 : -1}
              className="tab-btn"
              onClick={() => setActiveIndex(idx)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              {t(tab.labelKey)}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id="panel-console"
          aria-labelledby="tab-console"
          hidden={activeIndex !== 0}
        >
          {activeIndex === 0 && <ConsoleTab instance={instance} />}
        </div>

        <div
          role="tabpanel"
          id="panel-properties"
          aria-labelledby="tab-properties"
          hidden={activeIndex !== 1}
        >
          {activeIndex === 1 && <PropertiesTab instance={instance} onAnnounce={onAnnounce} />}
        </div>

        <div
          role="tabpanel"
          id="panel-lists"
          aria-labelledby="tab-lists"
          hidden={activeIndex !== 2}
        >
          {activeIndex === 2 && <ListsTab instance={instance} onAnnounce={onAnnounce} />}
        </div>

        <div
          role="tabpanel"
          id="panel-addons"
          aria-labelledby="tab-addons"
          hidden={activeIndex !== 3}
        >
          {activeIndex === 3 && (
            <AddonsTab
              instance={instance}
              busy={isTransitioning}
              onRestart={onRestart}
              onAnnounce={onAnnounce}
            />
          )}
        </div>

        <div
          role="tabpanel"
          id="panel-backups"
          aria-labelledby="tab-backups"
          hidden={activeIndex !== 4}
        >
          {activeIndex === 4 && <BackupsTab instance={instance} onAnnounce={onAnnounce} />}
        </div>

        <div
          role="tabpanel"
          id="panel-options"
          aria-labelledby="tab-options"
          hidden={activeIndex !== 5}
        >
          {activeIndex === 5 && (
            <OptionsTab
              instance={instance}
              onUpdated={onUpdated}
              onDeleted={onDeleted}
              onAnnounce={onAnnounce}
            />
          )}
        </div>
      </section>
    </>
  );
}
