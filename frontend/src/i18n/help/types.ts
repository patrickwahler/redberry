export type WikiCategory = 'all' | 'gameplay' | 'players' | 'performance' | 'system';

export type WikiArticleId =
  | 'gamemode'
  | 'whitelist-ops'
  | 'seed-reset'
  | 'engines-bedrock'
  | 'performance'
  | 'multi-instance'
  | 'network'
  | 'java-backups'
  | 'ota-auth';

export type CommandId =
  | 'gamemode-creative'
  | 'gamemode-survival'
  | 'op'
  | 'whitelist-toggle'
  | 'whitelist-add'
  | 'time-day'
  | 'weather-clear'
  | 'difficulty'
  | 'save-all';

export interface WikiArticleMeta {
  id: WikiArticleId;
  category: Exclude<WikiCategory, 'all'>;
  command?: string;
}

export interface CommandMeta {
  id: CommandId;
  cmd: string;
}

export interface WikiArticleCopy {
  title: string;
  summary: string;
  bullets: string[];
}

export interface HelpContent {
  articles: Record<WikiArticleId, WikiArticleCopy>;
  commands: Record<CommandId, string>;
}

export const WIKI_ARTICLE_META: ReadonlyArray<WikiArticleMeta> = [
  { id: 'gamemode', category: 'gameplay', command: 'gamemode creative @a' },
  { id: 'whitelist-ops', category: 'players', command: 'whitelist off' },
  { id: 'seed-reset', category: 'gameplay' },
  { id: 'engines-bedrock', category: 'performance' },
  { id: 'performance', category: 'performance' },
  { id: 'multi-instance', category: 'performance' },
  { id: 'network', category: 'system' },
  { id: 'java-backups', category: 'system' },
  { id: 'ota-auth', category: 'system' },
];

export const COMMAND_META: ReadonlyArray<CommandMeta> = [
  { id: 'gamemode-creative', cmd: 'gamemode creative <player>' },
  { id: 'gamemode-survival', cmd: 'gamemode survival @a' },
  { id: 'op', cmd: 'op <player>' },
  { id: 'whitelist-toggle', cmd: 'whitelist on / off' },
  { id: 'whitelist-add', cmd: 'whitelist add <player>' },
  { id: 'time-day', cmd: 'time set day' },
  { id: 'weather-clear', cmd: 'weather clear' },
  { id: 'difficulty', cmd: 'difficulty peaceful | easy | normal | hard' },
  { id: 'save-all', cmd: 'save-all' },
];
