export type InstanceStatus =
  | 'downloading'
  | 'stopped'
  | 'starting'
  | 'running'
  | 'stopping'
  | 'error';

export type EngineType = 'paper' | 'purpur' | 'leaf' | 'fabric' | 'folia' | 'vanilla';

export interface AuthStatus {
  enabled: boolean;
  authenticated: boolean;
  username?: string;
}

export interface HealthResponse {
  status: string;
  database: string;
  version: string;
  time: string;
}

export interface SystemMetrics {
  cpu_percent: number;
  ram_total_mb: number;
  ram_used_mb: number;
  ram_available_mb: number;
  ram_used_percent: number;
  disk_total_gb: number;
  disk_used_gb: number;
  disk_free_gb: number;
  disk_used_percent: number;
  uptime_seconds: number;
  os: string;
  platform: string;
  arch: string;
  cpu_temp_c?: number;
  collected_at: string;
}

export interface RuntimeState {
  status: InstanceStatus;
  download_progress: number;
  last_error?: string;
  pid?: number;
  cpu_percent: number;
  ram_used_mb: number;
  uptime_seconds: number;
  players_online: number;
  started_at?: string;
}

export interface InstanceView {
  id: string;
  name: string;
  icon: string;
  notes: string;
  engine: EngineType;
  mc_version: string;
  port: number;
  ram_mb: number;
  jvm_args: string;
  java_path: string;
  eula_accepted: boolean;
  auto_start: boolean;
  created_at: string;
  updated_at: string;
  runtime: RuntimeState;
}

export interface SystemStreamPayload {
  metrics: SystemMetrics;
  instances: InstanceView[];
  timestamp: string;
}

export interface CreateInstanceInput {
  id: string;
  name: string;
  icon?: string;
  notes?: string;
  engine: EngineType;
  mc_version: string;
  port: number;
  ram_mb: number;
  jvm_args?: string;
  java_path?: string;
  eula_accepted: boolean;
  auto_start: boolean;
  motd?: string;
}

export interface UpdateInstanceInput {
  name?: string;
  icon?: string;
  notes?: string;
  port?: number;
  ram_mb?: number;
  jvm_args?: string;
  java_path?: string;
  eula_accepted?: boolean;
  auto_start?: boolean;
}

export interface RAMGuardDecision {
  allowed: boolean;
  total_mb: number;
  available_mb: number;
  required_mb: number;
  running_allocated_mb: number;
  buffer_mb: number;
  max_safe_allocatable_mb: number;
  reason: string;
  suggested_action?: string;
}

export interface RunningInstanceSummary {
  id: string;
  name: string;
  ram_mb: number;
}

export interface InsufficientRAMPayload {
  code: 'INSUFFICIENT_RAM';
  error: string;
  reason: string;
  suggested_action?: string;
  decision: RAMGuardDecision;
  running_instances: RunningInstanceSummary[];
}

export interface VersionInfo {
  id: string;
  type: string;
  release_time?: string;
  latest: boolean;
}

export interface VersionList {
  engine: string;
  latest: string;
  versions: VersionInfo[];
  fetched_at: string;
}

export interface ConsoleLine {
  timestamp: string;
  line: string;
}

export type PropertyCategory =
  | 'gameplay'
  | 'world'
  | 'network'
  | 'security'
  | 'performance'
  | 'advanced';

export interface PropertySchema {
  key: string;
  category: PropertyCategory;
  type: 'string' | 'int' | 'bool' | 'enum';
  default: string;
  options?: string[];
  min?: number;
  max?: number;
  label: string;
  label_en?: string;
  description: string;
  description_en?: string;
}

export type ListType = 'ops' | 'whitelist' | 'banned-players' | 'banned-ips';

export interface OpEntry {
  uuid: string;
  name: string;
  level: number;
  bypassesPlayerLimit: boolean;
}

export interface WhitelistEntry {
  uuid: string;
  name: string;
}

export interface BannedPlayerEntry {
  uuid: string;
  name: string;
  created: string;
  source: string;
  expires: string;
  reason: string;
}

export interface BannedIPEntry {
  ip: string;
  created: string;
  source: string;
  expires: string;
  reason: string;
}

export interface Backup {
  id: string;
  instance_id: string;
  filename: string;
  size_bytes: number;
  created_at: string;
}

export interface WorldImportResult {
  imported: boolean;
  level_name: string;
  files_extracted: number;
  size_bytes: number;
  backup_created: boolean;
  backup_filename?: string;
}

export interface AppSettings {
  system_ram_buffer_mb?: string;
  theme?: string;
  auth_enabled?: string;
  auth_username?: string;
  [key: string]: string | undefined;
}

export interface UpdaterStatus {
  current_version: string;
  latest_version?: string;
  update_available: boolean;
  release_notes?: string;
  asset_url?: string;
  checksum_url?: string;
  published_at?: string;
  can_self_update: boolean;
  reason?: string;
}

export interface UpdaterApplyResult {
  status: string;
  previous_version: string;
  new_version: string;
  db_backup_path?: string;
  message: string;
}

export type AddonKind = 'plugins' | 'mods' | 'none';

export interface AddonItem {
  filename: string;
  name: string;
  enabled: boolean;
  size_bytes: number;
  modified_at: string;
}

export interface AddonListResponse {
  supported: boolean;
  kind: AddonKind;
  engine: string;
  mc_version: string;
  items: AddonItem[];
}

export interface AddonSearchHit {
  project_id: string;
  slug: string;
  title: string;
  description: string;
  author: string;
  downloads: number;
  icon_url: string;
}

export interface AddonSearchResponse {
  engine: string;
  mc_version: string;
  kind: 'plugins' | 'mods';
  hits: AddonSearchHit[];
}

export interface AddonInstallResponse {
  item: AddonItem;
  version_number: string;
  required_dependencies?: string[];
}

export interface NetworkInfo {
  hostname: string;
  mdns_url: string;
  ip_addresses: string[];
  can_change_hostname: boolean;
}

export interface UpdateHostnameResponse {
  hostname: string;
  mdns_url: string;
  applied: boolean;
}

export interface ChangelogRelease {
  tag: string;
  name: string;
  published_at: string;
  body: string;
  html_url: string;
  prerelease: boolean;
}

export interface ChangelogResponse {
  current_version: string;
  repo_url: string;
  cached_at: string;
  releases: ChangelogRelease[];
}
