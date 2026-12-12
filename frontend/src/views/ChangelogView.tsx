import type { ComponentChildren } from 'preact';
import { useCallback, useEffect, useState } from 'preact/hooks';
import { api } from '../api/client';
import { ExternalLinkIcon, RefreshIcon } from '../components/Icons';
import { useI18n } from '../i18n';
import type { ChangelogResponse } from '../types/api';
import { formatDateTime } from '../utils/format';

interface ChangelogViewProps {
  currentVersion: string;
  availableUpdate: string | null;
  onNavigateSettings: () => void;
}

const DEFAULT_REPO_URL = 'https://github.com/patrickwahler/redberry';

function normalizeVersion(version: string | undefined | null): string {
  if (!version) return '';
  return version.trim().replace(/^v/i, '').toLowerCase();
}

function isSameVersion(tag: string, current: string): boolean {
  const normTag = normalizeVersion(tag);
  const normCurrent = normalizeVersion(current);
  if (!normTag || !normCurrent || normCurrent === 'dev') return false;
  return normTag === normCurrent;
}

function safeHttpUrl(url: string | undefined, fallback: string): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return fallback;
}

function renderInlineMarkdown(text: string): ComponentChildren {
  const nodes: ComponentChildren[] = [];
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      nodes.push(
        <code key={`code-${keyIdx++}`} className="changelog-md__code mono">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      nodes.push(<strong key={`strong-${keyIdx++}`}>{token.slice(2, -2)}</strong>);
    } else {
      nodes.push(token);
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

type MarkdownBlock =
  | { type: 'h3'; text: string }
  | { type: 'h4'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'p'; text: string };

function parseMarkdownBlocks(body: string): MarkdownBlock[] {
  const lines = body.split(/\r?\n/);
  const blocks: MarkdownBlock[] = [];
  let paragraphLines: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      blocks.push({ type: 'p', text: paragraphLines.join(' ') });
      paragraphLines = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: 'ul', items: listItems });
      listItems = [];
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    if (trimmed.startsWith('### ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h4', text: trimmed.slice(4).trim() });
      continue;
    }

    if (trimmed.startsWith('## ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h3', text: trimmed.slice(3).trim() });
      continue;
    }

    if (trimmed.startsWith('# ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h3', text: trimmed.slice(2).trim() });
      continue;
    }

    const bulletMatch = /^\s*[-*]\s+(.+)$/.exec(rawLine);
    if (bulletMatch) {
      flushParagraph();
      listItems.push(bulletMatch[1].trim());
      continue;
    }

    flushList();
    paragraphLines.push(trimmed);
  }

  flushParagraph();
  flushList();

  return blocks;
}

function ReleaseMarkdown({ body }: { body: string }) {
  const blocks = parseMarkdownBlocks(body);

  return (
    <div className="changelog-md">
      {blocks.map((block, idx) => {
        if (block.type === 'h3') {
          return (
            <h3 key={idx} className="changelog-md__h3">
              {renderInlineMarkdown(block.text)}
            </h3>
          );
        }
        if (block.type === 'h4') {
          return (
            <h4 key={idx} className="changelog-md__h4">
              {renderInlineMarkdown(block.text)}
            </h4>
          );
        }
        if (block.type === 'ul') {
          return (
            <ul key={idx} className="changelog-md__list">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineMarkdown(item)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="changelog-md__p">
            {renderInlineMarkdown(block.text)}
          </p>
        );
      })}
    </div>
  );
}

export function ChangelogView({
  currentVersion,
  availableUpdate,
  onNavigateSettings,
}: ChangelogViewProps) {
  const { lang, t } = useI18n();
  const [data, setData] = useState<ChangelogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadChangelog = useCallback(
    async (forceRefresh: boolean) => {
      if (forceRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const res = await api.getChangelog(forceRefresh);
        setData(res);
      } catch (err) {
        setError(err instanceof Error && err.message ? err.message : t('changelog.errorFallback'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [t]
  );

  useEffect(() => {
    loadChangelog(false);
  }, [loadChangelog]);

  const effectiveCurrentVersion = data?.current_version || currentVersion;
  const repoUrl = safeHttpUrl(data?.repo_url, DEFAULT_REPO_URL).replace(/\/+$/, '');
  const releasesUrl = `${repoUrl}/releases`;
  const releases = data?.releases ?? [];

  return (
    <>
      <div className="page-header">
        <div className="page-header__title-group">
          <h1>{t('changelog.title')}</h1>
          <p className="page-subtitle">{t('changelog.subtitle')}</p>
        </div>

        <div className="btn-group">
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => loadChangelog(true)}
            disabled={loading || refreshing}
          >
            <RefreshIcon />
            <span>{refreshing ? t('changelog.refreshing') : t('changelog.refresh')}</span>
          </button>

          <a
            href={releasesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--sm"
          >
            <span>{t('changelog.githubReleases')}</span>
            <ExternalLinkIcon />
          </a>
        </div>
      </div>

      {availableUpdate && (
        <section
          className="alert alert--info changelog-update-banner"
          aria-label={t('changelog.updateBannerAria')}
        >
          <div className="alert__content">
            <strong>{t('changelog.updateBannerTitle', { version: availableUpdate })}</strong>
            <span>
              {t('changelog.updateBannerDesc', {
                version: availableUpdate,
                current: effectiveCurrentVersion,
              })}
            </span>
          </div>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={onNavigateSettings}
          >
            {t('changelog.updateBannerBtn')}
          </button>
        </section>
      )}

      {loading && !data && (
        <div className="card changelog-state" role="status" aria-live="polite">
          <p>{t('changelog.loading')}</p>
        </div>
      )}

      {error && (
        <div className="alert alert--error changelog-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => loadChangelog(true)}
            disabled={loading || refreshing}
          >
            {t('changelog.retry')}
          </button>
        </div>
      )}

      {!loading && !error && data && releases.length === 0 && (
        <div className="card empty-state">
          <h2>{t('changelog.emptyTitle')}</h2>
          <p className="empty-state__desc">{t('changelog.emptyDesc')}</p>
        </div>
      )}

      {releases.length > 0 && (
        <section className="changelog-timeline" aria-label={t('changelog.listAria')}>
          {data?.cached_at && (
            <p className="changelog-meta">
              {t('changelog.cachedAt', { date: formatDateTime(data.cached_at, lang) })}
            </p>
          )}

          {releases.map((release) => {
            const installed = isSameVersion(release.tag, effectiveCurrentVersion);
            const releaseUrl = safeHttpUrl(release.html_url, releasesUrl);
            const hasNotes = Boolean(release.body && release.body.trim());

            return (
              <article
                key={release.tag}
                className={
                  installed
                    ? 'card changelog-card changelog-card--installed'
                    : 'card changelog-card'
                }
              >
                <header className="changelog-card__header">
                  <div className="changelog-card__title-group">
                    <div className="changelog-card__badges">
                      <span className="badge badge--tag mono">{release.tag}</span>
                      {installed && (
                        <span className="badge badge--running">
                          {t('changelog.installedBadge')}
                        </span>
                      )}
                      {release.prerelease && (
                        <span className="badge badge--starting">
                          {t('changelog.prereleaseBadge')}
                        </span>
                      )}
                    </div>
                    <h2 className="changelog-card__title">{release.name || release.tag}</h2>
                    {release.published_at && (
                      <p className="changelog-card__date">
                        <time dateTime={release.published_at}>
                          {t('changelog.publishedOn', {
                            date: formatDateTime(release.published_at, lang),
                          })}
                        </time>
                      </p>
                    )}
                  </div>

                  <a
                    href={releaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--ghost btn--sm changelog-card__ext-link"
                    aria-label={t('changelog.openReleaseAria', { tag: release.tag })}
                  >
                    <span>{t('changelog.viewOnGithub')}</span>
                    <ExternalLinkIcon />
                  </a>
                </header>

                <div className="changelog-card__body">
                  {hasNotes ? (
                    <ReleaseMarkdown body={release.body} />
                  ) : (
                    <p className="changelog-empty-notes">{t('changelog.noNotes')}</p>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </>
  );
}
