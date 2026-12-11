import { useMemo, useState } from 'preact/hooks';
import { useI18n } from '../i18n';
import {
  COMMAND_META,
  getHelpContent,
  WIKI_ARTICLE_META,
  type WikiCategory,
} from '../i18n/help';

export function HelpView() {
  const { lang, t } = useI18n();
  const [category, setCategory] = useState<WikiCategory>('all');
  const [search, setSearch] = useState('');

  const helpContent = useMemo(() => getHelpContent(lang), [lang]);

  const categories: Array<{ id: WikiCategory; label: string }> = [
    { id: 'all', label: t('help.catAll') },
    { id: 'gameplay', label: t('help.catGameplay') },
    { id: 'players', label: t('help.catPlayers') },
    { id: 'performance', label: t('help.catPerformance') },
    { id: 'system', label: t('help.catSystem') },
  ];

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return WIKI_ARTICLE_META.map((meta) => ({
      ...meta,
      ...helpContent.articles[meta.id],
    })).filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.bullets.some((b) => b.toLowerCase().includes(q)) ||
        (a.command && a.command.toLowerCase().includes(q))
      );
    });
  }, [category, search, helpContent]);

  const filteredCommands = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = COMMAND_META.map((meta) => ({
      cmd: meta.cmd,
      desc: helpContent.commands[meta.id],
    }));
    if (!q) return list;
    return list.filter(
      (c) => c.cmd.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)
    );
  }, [search, helpContent]);

  return (
    <>
      <div className="page-header">
        <div className="page-header__title-group">
          <h1>{t('help.title')}</h1>
          <p className="page-subtitle">{t('help.subtitle')}</p>
        </div>
      </div>

      <section className="card" aria-labelledby="wiki-filter-heading">
        <h2 id="wiki-filter-heading" className="sr-only">
          {t('help.searchHeading')}
        </h2>
        <div className="form-field">
          <label htmlFor="wiki-search" className="form-label">
            {t('help.searchLabel')}
          </label>
          <input
            id="wiki-search"
            type="search"
            className="form-input"
            value={search}
            onInput={(e) => setSearch((e.target as HTMLInputElement).value)}
            placeholder={t('help.searchPlaceholder')}
          />
        </div>

        <div className="pill-bar" role="group" aria-label={t('help.categoriesAria')}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="pill-btn"
              aria-pressed={category === cat.id}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      <section className="wiki-list" aria-labelledby="wiki-articles-heading">
        <h2 id="wiki-articles-heading">{t('help.articlesHeading')}</h2>

        {filteredArticles.length === 0 ? (
          <div className="empty-state">
            <h3>{t('help.noResultsTitle')}</h3>
            <p className="empty-state__desc">{t('help.noResultsDesc')}</p>
          </div>
        ) : (
          filteredArticles.map((article, idx) => (
            <details key={article.id} className="card wiki-item" open={idx === 0 && !search}>
              <summary className="wiki-item__summary">
                <span>{article.title}</span>
              </summary>
              <div className="wiki-item__body">
                <p>{article.summary}</p>
                <ul className="wiki-bullets">
                  {article.bullets.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
                {article.command && (
                  <p className="wiki-cmd">
                    <span className="form-hint">{t('help.exampleCommand')}: </span>
                    <code className="mono">{article.command}</code>
                  </p>
                )}
              </div>
            </details>
          ))
        )}
      </section>

      <section className="card" aria-labelledby="wiki-commands-heading">
        <h2 id="wiki-commands-heading">{t('help.commandsHeading')}</h2>
        <p className="form-hint">{t('help.commandsHint')}</p>
        <div className="table-wrap">
          <table className="data-table">
            <caption>{t('help.commandsCaption')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('help.colCommand')}</th>
                <th scope="col">{t('help.colDescription')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredCommands.map((item) => (
                <tr key={item.cmd}>
                  <td>
                    <code className="mono">{item.cmd}</code>
                  </td>
                  <td>{item.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
