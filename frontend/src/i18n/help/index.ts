import type { Lang } from '../index';
import { helpDe } from './de';
import { helpEn } from './en';
import { helpEs } from './es';
import { helpFr } from './fr';
import { helpIt } from './it';
import { helpJa } from './ja';
import { helpPl } from './pl';
import { helpPt } from './pt';
import { helpRu } from './ru';
import { helpTr } from './tr';
import { helpZh } from './zh';
import type { HelpContent } from './types';

export { COMMAND_META, WIKI_ARTICLE_META, type WikiCategory } from './types';

const HELP_DICTIONARIES: Record<Lang, HelpContent> = {
  en: helpEn,
  de: helpDe,
  it: helpIt,
  es: helpEs,
  ru: helpRu,
  fr: helpFr,
  pt: helpPt,
  pl: helpPl,
  ja: helpJa,
  zh: helpZh,
  tr: helpTr,
};

export function getHelpContent(lang: Lang): HelpContent {
  return HELP_DICTIONARIES[lang] ?? helpEn;
}
