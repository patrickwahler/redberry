export type CommandCategory = 'all' | 'time' | 'weather' | 'gameplay' | 'players' | 'server';

export type ConcreteCommandCategory = Exclude<CommandCategory, 'all'>;

export interface MinecraftCommandPreset {
  id: string;
  command: string;
  category: ConcreteCommandCategory;
  hasPlaceholder: boolean;
  engineNote?: 'plugins';
}

export const COMMAND_CATEGORIES: ReadonlyArray<CommandCategory> = [
  'all',
  'time',
  'weather',
  'gameplay',
  'players',
  'server',
];

export const MINECRAFT_COMMANDS: ReadonlyArray<MinecraftCommandPreset> = [
  // Time & Clock
  { id: 'time-day', command: 'time set day', category: 'time', hasPlaceholder: false },
  { id: 'time-noon', command: 'time set noon', category: 'time', hasPlaceholder: false },
  { id: 'time-sunset', command: 'time set sunset', category: 'time', hasPlaceholder: false },
  { id: 'time-night', command: 'time set night', category: 'time', hasPlaceholder: false },
  { id: 'time-midnight', command: 'time set midnight', category: 'time', hasPlaceholder: false },
  { id: 'time-add', command: 'time add 1000', category: 'time', hasPlaceholder: false },
  {
    id: 'daylight-off',
    command: 'gamerule doDaylightCycle false',
    category: 'time',
    hasPlaceholder: false,
  },
  {
    id: 'daylight-on',
    command: 'gamerule doDaylightCycle true',
    category: 'time',
    hasPlaceholder: false,
  },

  // Weather
  { id: 'weather-clear', command: 'weather clear', category: 'weather', hasPlaceholder: false },
  { id: 'weather-rain', command: 'weather rain', category: 'weather', hasPlaceholder: false },
  { id: 'weather-thunder', command: 'weather thunder', category: 'weather', hasPlaceholder: false },
  {
    id: 'weather-cycle-off',
    command: 'gamerule doWeatherCycle false',
    category: 'weather',
    hasPlaceholder: false,
  },
  {
    id: 'weather-cycle-on',
    command: 'gamerule doWeatherCycle true',
    category: 'weather',
    hasPlaceholder: false,
  },

  // Gameplay & Difficulty
  {
    id: 'gm-survival',
    command: 'gamemode survival @a',
    category: 'gameplay',
    hasPlaceholder: false,
  },
  {
    id: 'gm-creative',
    command: 'gamemode creative @a',
    category: 'gameplay',
    hasPlaceholder: false,
  },
  {
    id: 'gm-adventure',
    command: 'gamemode adventure @a',
    category: 'gameplay',
    hasPlaceholder: false,
  },
  {
    id: 'gm-spectator',
    command: 'gamemode spectator <player>',
    category: 'gameplay',
    hasPlaceholder: true,
  },
  {
    id: 'diff-peaceful',
    command: 'difficulty peaceful',
    category: 'gameplay',
    hasPlaceholder: false,
  },
  { id: 'diff-easy', command: 'difficulty easy', category: 'gameplay', hasPlaceholder: false },
  { id: 'diff-normal', command: 'difficulty normal', category: 'gameplay', hasPlaceholder: false },
  { id: 'diff-hard', command: 'difficulty hard', category: 'gameplay', hasPlaceholder: false },
  {
    id: 'keep-inv-on',
    command: 'gamerule keepInventory true',
    category: 'gameplay',
    hasPlaceholder: false,
  },
  {
    id: 'keep-inv-off',
    command: 'gamerule keepInventory false',
    category: 'gameplay',
    hasPlaceholder: false,
  },
  {
    id: 'mob-grief-off',
    command: 'gamerule mobGriefing false',
    category: 'gameplay',
    hasPlaceholder: false,
  },
  { id: 'pvp-off', command: 'gamerule pvp false', category: 'gameplay', hasPlaceholder: false },

  // Players & Teleport
  { id: 'list', command: 'list', category: 'players', hasPlaceholder: false },
  { id: 'say', command: 'say <message>', category: 'players', hasPlaceholder: true },
  { id: 'tp', command: 'tp <player> <target>', category: 'players', hasPlaceholder: true },
  {
    id: 'give-diamonds',
    command: 'give <player> minecraft:diamond 16',
    category: 'players',
    hasPlaceholder: true,
  },
  {
    id: 'xp-add',
    command: 'xp add <player> 10 levels',
    category: 'players',
    hasPlaceholder: true,
  },
  {
    id: 'effect-nightvision',
    command: 'effect give <player> minecraft:night_vision 300',
    category: 'players',
    hasPlaceholder: true,
  },
  { id: 'op', command: 'op <player>', category: 'players', hasPlaceholder: true },
  { id: 'deop', command: 'deop <player>', category: 'players', hasPlaceholder: true },
  { id: 'kick', command: 'kick <player> <reason>', category: 'players', hasPlaceholder: true },
  { id: 'ban', command: 'ban <player> <reason>', category: 'players', hasPlaceholder: true },
  { id: 'pardon', command: 'pardon <player>', category: 'players', hasPlaceholder: true },

  // World & Server
  { id: 'save-all', command: 'save-all', category: 'server', hasPlaceholder: false },
  { id: 'seed', command: 'seed', category: 'server', hasPlaceholder: false },
  { id: 'setworldspawn', command: 'setworldspawn', category: 'server', hasPlaceholder: false },
  { id: 'whitelist-on', command: 'whitelist on', category: 'server', hasPlaceholder: false },
  { id: 'whitelist-off', command: 'whitelist off', category: 'server', hasPlaceholder: false },
  { id: 'whitelist-reload', command: 'whitelist reload', category: 'server', hasPlaceholder: false },
  {
    id: 'kill-items',
    command: 'kill @e[type=item]',
    category: 'server',
    hasPlaceholder: false,
  },
  { id: 'tps', command: 'tps', category: 'server', hasPlaceholder: false, engineNote: 'plugins' },
  {
    id: 'plugins',
    command: 'plugins',
    category: 'server',
    hasPlaceholder: false,
    engineNote: 'plugins',
  },
];
