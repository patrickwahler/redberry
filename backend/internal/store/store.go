package store

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	_ "modernc.org/sqlite"
)

// ErrNotFound is returned when a requested record does not exist.
var ErrNotFound = errors.New("record not found")

const (
	SettingAuthEnabled       = "auth_enabled"
	SettingAuthUsername      = "auth_username"
	SettingAuthPasswordHash  = "auth_password_hash"
	SettingSystemRAMBufferMB = "system_ram_buffer_mb"
	SettingTheme             = "theme"

	DefaultSystemRAMBufferMB uint64 = 512
)

// Instance represents a configured Minecraft server instance.
type Instance struct {
	ID           string    `json:"id"`
	Name         string    `json:"name"`
	Icon         string    `json:"icon"`
	Notes        string    `json:"notes"`
	Engine       string    `json:"engine"`
	MCVersion    string    `json:"mc_version"`
	Port         int       `json:"port"`
	RAMMB        uint64    `json:"ram_mb"`
	JVMArgs      string    `json:"jvm_args"`
	JavaPath     string    `json:"java_path"`
	EULAAccepted bool      `json:"eula_accepted"`
	AutoStart    bool      `json:"auto_start"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// Session represents an authenticated user session.
type Session struct {
	TokenHash string    `json:"-"`
	ExpiresAt time.Time `json:"expires_at"`
	CreatedAt time.Time `json:"created_at"`
}

// Backup represents a compressed backup archive for an instance.
type Backup struct {
	ID         string    `json:"id"`
	InstanceID string    `json:"instance_id"`
	Filename   string    `json:"filename"`
	SizeBytes  int64     `json:"size_bytes"`
	CreatedAt  time.Time `json:"created_at"`
}

// Store wraps the SQLite database connection.
type Store struct {
	db *sql.DB
}

type migration struct {
	version            int
	disableForeignKeys bool
	sql                string
}

var migrations = []migration{
	{
		version: 1,
		sql: `
CREATE TABLE IF NOT EXISTS instances (
	id TEXT PRIMARY KEY,
	name TEXT NOT NULL,
	engine TEXT NOT NULL CHECK(engine IN ('vanilla', 'paper')),
	mc_version TEXT NOT NULL,
	port INTEGER NOT NULL UNIQUE CHECK(port BETWEEN 1024 AND 65535),
	ram_mb INTEGER NOT NULL CHECK(ram_mb >= 256),
	jvm_args TEXT NOT NULL DEFAULT '',
	java_path TEXT NOT NULL DEFAULT 'java',
	eula_accepted INTEGER NOT NULL DEFAULT 0,
	auto_start INTEGER NOT NULL DEFAULT 0,
	created_at TEXT NOT NULL,
	updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
	key TEXT PRIMARY KEY,
	value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
	token_hash TEXT PRIMARY KEY,
	expires_at TEXT NOT NULL,
	created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS backups (
	id TEXT PRIMARY KEY,
	instance_id TEXT NOT NULL REFERENCES instances(id) ON DELETE CASCADE,
	filename TEXT NOT NULL,
	size_bytes INTEGER NOT NULL DEFAULT 0,
	created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_backups_instance_id ON backups(instance_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

INSERT OR IGNORE INTO settings (key, value) VALUES
	('auth_enabled', 'false'),
	('auth_username', ''),
	('auth_password_hash', ''),
	('system_ram_buffer_mb', '512'),
	('theme', 'system');
`,
	},
	{
		version: 2,
		sql: `
ALTER TABLE instances ADD COLUMN icon TEXT NOT NULL DEFAULT '';
ALTER TABLE instances ADD COLUMN notes TEXT NOT NULL DEFAULT '';
`,
	},
	{
		version:            3,
		disableForeignKeys: true,
		sql: `
CREATE TABLE instances_v3 (
	id TEXT PRIMARY KEY,
	name TEXT NOT NULL,
	icon TEXT NOT NULL DEFAULT '',
	notes TEXT NOT NULL DEFAULT '',
	engine TEXT NOT NULL CHECK(engine IN ('vanilla', 'paper', 'purpur', 'fabric', 'folia')),
	mc_version TEXT NOT NULL,
	port INTEGER NOT NULL UNIQUE CHECK(port >= 1024 AND port <= 65535),
	ram_mb INTEGER NOT NULL CHECK(ram_mb >= 256),
	jvm_args TEXT NOT NULL DEFAULT '',
	java_path TEXT NOT NULL DEFAULT 'java',
	eula_accepted INTEGER NOT NULL DEFAULT 0,
	auto_start INTEGER NOT NULL DEFAULT 0,
	created_at TEXT NOT NULL,
	updated_at TEXT NOT NULL
);

INSERT INTO instances_v3 (
	id, name, icon, notes, engine, mc_version, port, ram_mb, jvm_args, java_path,
	eula_accepted, auto_start, created_at, updated_at
)
SELECT
	id, name, icon, notes, engine, mc_version, port, ram_mb, jvm_args, java_path,
	eula_accepted, auto_start, created_at, updated_at
FROM instances;

DROP TABLE instances;
ALTER TABLE instances_v3 RENAME TO instances;
`,
	},
	{
		version:            4,
		disableForeignKeys: true,
		sql: `
CREATE TABLE instances_v4 (
	id TEXT PRIMARY KEY,
	name TEXT NOT NULL,
	icon TEXT NOT NULL DEFAULT '',
	notes TEXT NOT NULL DEFAULT '',
	engine TEXT NOT NULL CHECK(engine IN ('vanilla', 'paper', 'purpur', 'leaf', 'fabric', 'folia')),
	mc_version TEXT NOT NULL,
	port INTEGER NOT NULL UNIQUE CHECK(port >= 1024 AND port <= 65535),
	ram_mb INTEGER NOT NULL CHECK(ram_mb >= 256),
	jvm_args TEXT NOT NULL DEFAULT '',
	java_path TEXT NOT NULL DEFAULT 'java',
	eula_accepted INTEGER NOT NULL DEFAULT 0,
	auto_start INTEGER NOT NULL DEFAULT 0,
	created_at TEXT NOT NULL,
	updated_at TEXT NOT NULL
);

INSERT INTO instances_v4 (
	id, name, icon, notes, engine, mc_version, port, ram_mb, jvm_args, java_path,
	eula_accepted, auto_start, created_at, updated_at
)
SELECT
	id, name, icon, notes, engine, mc_version, port, ram_mb, jvm_args, java_path,
	eula_accepted, auto_start, created_at, updated_at
FROM instances;

DROP TABLE instances;
ALTER TABLE instances_v4 RENAME TO instances;
`,
	},
}

// Open opens (or creates) the SQLite database at dbPath, enables WAL mode and
// foreign keys, and applies any pending schema migrations.
func Open(dbPath string) (*Store, error) {
	if strings.TrimSpace(dbPath) == "" {
		return nil, fmt.Errorf("database path cannot be empty")
	}

	dsn := dbPath
	if !strings.HasPrefix(dsn, "file:") && dsn != ":memory:" {
		dsn = "file:" + dbPath
	}

	db, err := sql.Open("sqlite", dsn)
	if err != nil {
		return nil, fmt.Errorf("open sqlite %q: %w", dbPath, err)
	}

	// SQLite performs best and avoids SQLITE_BUSY under concurrent writes with
	// a single connection in pure-Go mode on low-memory devices.
	db.SetMaxOpenConns(1)
	db.SetMaxIdleConns(1)
	db.SetConnMaxLifetime(0)

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := db.PingContext(ctx); err != nil {
		_ = db.Close()
		return nil, fmt.Errorf("ping sqlite: %w", err)
	}

	pragmas := []string{
		"PRAGMA journal_mode=WAL;",
		"PRAGMA synchronous=NORMAL;",
		"PRAGMA foreign_keys=ON;",
		"PRAGMA busy_timeout=5000;",
	}
	for _, p := range pragmas {
		if _, err := db.ExecContext(ctx, p); err != nil {
			_ = db.Close()
			return nil, fmt.Errorf("apply pragma %q: %w", p, err)
		}
	}

	s := &Store{db: db}
	if err := s.migrate(ctx); err != nil {
		_ = db.Close()
		return nil, fmt.Errorf("run migrations: %w", err)
	}

	return s, nil
}

// Close closes the underlying database connection.
func (s *Store) Close() error {
	if s == nil || s.db == nil {
		return nil
	}
	return s.db.Close()
}

// Ping verifies database connectivity.
func (s *Store) Ping(ctx context.Context) error {
	return s.db.PingContext(ctx)
}

// JournalMode returns the active SQLite journal mode (e.g., "wal").
func (s *Store) JournalMode(ctx context.Context) (string, error) {
	var mode string
	if err := s.db.QueryRowContext(ctx, "PRAGMA journal_mode;").Scan(&mode); err != nil {
		return "", err
	}
	return strings.ToLower(mode), nil
}

func (s *Store) migrate(ctx context.Context) error {
	_, err := s.db.ExecContext(ctx, `
CREATE TABLE IF NOT EXISTS schema_migrations (
	version INTEGER PRIMARY KEY,
	applied_at TEXT NOT NULL
);`)
	if err != nil {
		return fmt.Errorf("create schema_migrations table: %w", err)
	}

	for _, m := range migrations {
		var exists int
		err := s.db.QueryRowContext(ctx, `SELECT COUNT(1) FROM schema_migrations WHERE version = ?`, m.version).Scan(&exists)
		if err != nil {
			return fmt.Errorf("check migration %d: %w", m.version, err)
		}
		if exists > 0 {
			continue
		}

		if m.disableForeignKeys {
			if _, err := s.db.ExecContext(ctx, "PRAGMA foreign_keys=OFF;"); err != nil {
				return fmt.Errorf("disable foreign keys for migration %d: %w", m.version, err)
			}
		}

		tx, err := s.db.BeginTx(ctx, nil)
		if err != nil {
			if m.disableForeignKeys {
				_, _ = s.db.ExecContext(ctx, "PRAGMA foreign_keys=ON;")
			}
			return fmt.Errorf("begin migration %d: %w", m.version, err)
		}

		if _, err := tx.ExecContext(ctx, m.sql); err != nil {
			_ = tx.Rollback()
			if m.disableForeignKeys {
				_, _ = s.db.ExecContext(ctx, "PRAGMA foreign_keys=ON;")
			}
			return fmt.Errorf("execute migration %d: %w", m.version, err)
		}

		if _, err := tx.ExecContext(ctx,
			`INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)`,
			m.version, formatTime(time.Now().UTC()),
		); err != nil {
			_ = tx.Rollback()
			if m.disableForeignKeys {
				_, _ = s.db.ExecContext(ctx, "PRAGMA foreign_keys=ON;")
			}
			return fmt.Errorf("record migration %d: %w", m.version, err)
		}

		if err := tx.Commit(); err != nil {
			if m.disableForeignKeys {
				_, _ = s.db.ExecContext(ctx, "PRAGMA foreign_keys=ON;")
			}
			return fmt.Errorf("commit migration %d: %w", m.version, err)
		}

		if m.disableForeignKeys {
			if _, err := s.db.ExecContext(ctx, "PRAGMA foreign_keys=ON;"); err != nil {
				return fmt.Errorf("re-enable foreign keys after migration %d: %w", m.version, err)
			}
		}
	}

	return nil
}

// CreateInstance inserts a new Minecraft server instance record.
func (s *Store) CreateInstance(ctx context.Context, inst *Instance) error {
	now := time.Now().UTC()
	if inst.CreatedAt.IsZero() {
		inst.CreatedAt = now
	}
	inst.UpdatedAt = now
	if strings.TrimSpace(inst.JavaPath) == "" {
		inst.JavaPath = "java"
	}

	_, err := s.db.ExecContext(ctx, `
INSERT INTO instances (
	id, name, icon, notes, engine, mc_version, port, ram_mb, jvm_args, java_path,
	eula_accepted, auto_start, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		inst.ID,
		inst.Name,
		inst.Icon,
		inst.Notes,
		inst.Engine,
		inst.MCVersion,
		inst.Port,
		inst.RAMMB,
		inst.JVMArgs,
		inst.JavaPath,
		boolToInt(inst.EULAAccepted),
		boolToInt(inst.AutoStart),
		formatTime(inst.CreatedAt),
		formatTime(inst.UpdatedAt),
	)
	if err != nil {
		return fmt.Errorf("create instance %q: %w", inst.ID, err)
	}
	return nil
}

// GetInstance retrieves an instance by ID.
func (s *Store) GetInstance(ctx context.Context, id string) (*Instance, error) {
	row := s.db.QueryRowContext(ctx, `
SELECT id, name, icon, notes, engine, mc_version, port, ram_mb, jvm_args, java_path,
       eula_accepted, auto_start, created_at, updated_at
FROM instances WHERE id = ?`, id)

	inst, err := scanInstance(row)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("get instance %q: %w", id, err)
	}
	return inst, nil
}

// ListInstances returns all configured instances ordered by creation date.
func (s *Store) ListInstances(ctx context.Context) ([]Instance, error) {
	rows, err := s.db.QueryContext(ctx, `
SELECT id, name, icon, notes, engine, mc_version, port, ram_mb, jvm_args, java_path,
       eula_accepted, auto_start, created_at, updated_at
FROM instances ORDER BY created_at ASC`)
	if err != nil {
		return nil, fmt.Errorf("list instances: %w", err)
	}
	defer rows.Close()

	var result []Instance
	for rows.Next() {
		inst, err := scanInstance(rows)
		if err != nil {
			return nil, fmt.Errorf("scan instance: %w", err)
		}
		result = append(result, *inst)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate instances: %w", err)
	}
	return result, nil
}

// UpdateInstance updates mutable fields on an existing instance.
func (s *Store) UpdateInstance(ctx context.Context, inst *Instance) error {
	inst.UpdatedAt = time.Now().UTC()
	if strings.TrimSpace(inst.JavaPath) == "" {
		inst.JavaPath = "java"
	}

	res, err := s.db.ExecContext(ctx, `
UPDATE instances
SET name = ?, icon = ?, notes = ?, engine = ?, mc_version = ?, port = ?, ram_mb = ?,
    jvm_args = ?, java_path = ?, eula_accepted = ?, auto_start = ?, updated_at = ?
WHERE id = ?`,
		inst.Name,
		inst.Icon,
		inst.Notes,
		inst.Engine,
		inst.MCVersion,
		inst.Port,
		inst.RAMMB,
		inst.JVMArgs,
		inst.JavaPath,
		boolToInt(inst.EULAAccepted),
		boolToInt(inst.AutoStart),
		formatTime(inst.UpdatedAt),
		inst.ID,
	)
	if err != nil {
		return fmt.Errorf("update instance %q: %w", inst.ID, err)
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if affected == 0 {
		return ErrNotFound
	}
	return nil
}

// DeleteInstance removes an instance and cascades to its backups.
func (s *Store) DeleteInstance(ctx context.Context, id string) error {
	res, err := s.db.ExecContext(ctx, `DELETE FROM instances WHERE id = ?`, id)
	if err != nil {
		return fmt.Errorf("delete instance %q: %w", id, err)
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if affected == 0 {
		return ErrNotFound
	}
	return nil
}

// GetSetting fetches a setting value by key.
func (s *Store) GetSetting(ctx context.Context, key string) (string, error) {
	var val string
	err := s.db.QueryRowContext(ctx, `SELECT value FROM settings WHERE key = ?`, key).Scan(&val)
	if errors.Is(err, sql.ErrNoRows) {
		return "", ErrNotFound
	}
	if err != nil {
		return "", fmt.Errorf("get setting %q: %w", key, err)
	}
	return val, nil
}

// SetSetting inserts or updates a setting key/value pair.
func (s *Store) SetSetting(ctx context.Context, key, value string) error {
	_, err := s.db.ExecContext(ctx, `
INSERT INTO settings (key, value) VALUES (?, ?)
ON CONFLICT(key) DO UPDATE SET value = excluded.value`, key, value)
	if err != nil {
		return fmt.Errorf("set setting %q: %w", key, err)
	}
	return nil
}

// GetAllSettings returns all settings as a map.
func (s *Store) GetAllSettings(ctx context.Context) (map[string]string, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT key, value FROM settings`)
	if err != nil {
		return nil, fmt.Errorf("list settings: %w", err)
	}
	defer rows.Close()

	out := make(map[string]string)
	for rows.Next() {
		var k, v string
		if err := rows.Scan(&k, &v); err != nil {
			return nil, err
		}
		out[k] = v
	}
	return out, rows.Err()
}

// GetSystemRAMBufferMB returns the configured OS RAM safety buffer in MB.
func (s *Store) GetSystemRAMBufferMB(ctx context.Context) uint64 {
	raw, err := s.GetSetting(ctx, SettingSystemRAMBufferMB)
	if err != nil {
		return DefaultSystemRAMBufferMB
	}
	val, err := strconv.ParseUint(strings.TrimSpace(raw), 10, 64)
	if err != nil || val == 0 {
		return DefaultSystemRAMBufferMB
	}
	return val
}

// ResetAuth disables opt-in authentication, clears credentials, and revokes all sessions.
func (s *Store) ResetAuth(ctx context.Context) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin reset auth: %w", err)
	}

	updates := map[string]string{
		SettingAuthEnabled:      "false",
		SettingAuthUsername:     "",
		SettingAuthPasswordHash: "",
	}
	for k, v := range updates {
		if _, err := tx.ExecContext(ctx, `
INSERT INTO settings (key, value) VALUES (?, ?)
ON CONFLICT(key) DO UPDATE SET value = excluded.value`, k, v); err != nil {
			_ = tx.Rollback()
			return fmt.Errorf("reset setting %q: %w", k, err)
		}
	}

	if _, err := tx.ExecContext(ctx, `DELETE FROM sessions`); err != nil {
		_ = tx.Rollback()
		return fmt.Errorf("clear sessions: %w", err)
	}

	return tx.Commit()
}

// CreateSession persists a hashed session token.
func (s *Store) CreateSession(ctx context.Context, sess Session) error {
	if sess.CreatedAt.IsZero() {
		sess.CreatedAt = time.Now().UTC()
	}
	_, err := s.db.ExecContext(ctx, `
INSERT INTO sessions (token_hash, expires_at, created_at) VALUES (?, ?, ?)`,
		sess.TokenHash, formatTime(sess.ExpiresAt), formatTime(sess.CreatedAt))
	if err != nil {
		return fmt.Errorf("create session: %w", err)
	}
	return nil
}

// GetSession retrieves a session by its hashed token.
func (s *Store) GetSession(ctx context.Context, tokenHash string) (*Session, error) {
	var sess Session
	var expStr, creStr string
	err := s.db.QueryRowContext(ctx, `
SELECT token_hash, expires_at, created_at FROM sessions WHERE token_hash = ?`, tokenHash).
		Scan(&sess.TokenHash, &expStr, &creStr)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("get session: %w", err)
	}
	if sess.ExpiresAt, err = parseTime(expStr); err != nil {
		return nil, err
	}
	if sess.CreatedAt, err = parseTime(creStr); err != nil {
		return nil, err
	}
	return &sess, nil
}

// DeleteSession revokes a single session.
func (s *Store) DeleteSession(ctx context.Context, tokenHash string) error {
	_, err := s.db.ExecContext(ctx, `DELETE FROM sessions WHERE token_hash = ?`, tokenHash)
	return err
}

// PurgeExpiredSessions deletes sessions expired before now.
func (s *Store) PurgeExpiredSessions(ctx context.Context, now time.Time) (int64, error) {
	res, err := s.db.ExecContext(ctx, `DELETE FROM sessions WHERE expires_at <= ?`, formatTime(now.UTC()))
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

// CreateBackup records a backup archive in the database.
func (s *Store) CreateBackup(ctx context.Context, b *Backup) error {
	if b.CreatedAt.IsZero() {
		b.CreatedAt = time.Now().UTC()
	}
	_, err := s.db.ExecContext(ctx, `
INSERT INTO backups (id, instance_id, filename, size_bytes, created_at)
VALUES (?, ?, ?, ?, ?)`,
		b.ID, b.InstanceID, b.Filename, b.SizeBytes, formatTime(b.CreatedAt))
	if err != nil {
		return fmt.Errorf("create backup %q: %w", b.ID, err)
	}
	return nil
}

// ListBackups returns all backups for an instance, newest first.
func (s *Store) ListBackups(ctx context.Context, instanceID string) ([]Backup, error) {
	rows, err := s.db.QueryContext(ctx, `
SELECT id, instance_id, filename, size_bytes, created_at
FROM backups WHERE instance_id = ? ORDER BY created_at DESC`, instanceID)
	if err != nil {
		return nil, fmt.Errorf("list backups: %w", err)
	}
	defer rows.Close()

	var result []Backup
	for rows.Next() {
		var b Backup
		var creStr string
		if err := rows.Scan(&b.ID, &b.InstanceID, &b.Filename, &b.SizeBytes, &creStr); err != nil {
			return nil, err
		}
		var err error
		if b.CreatedAt, err = parseTime(creStr); err != nil {
			return nil, err
		}
		result = append(result, b)
	}
	return result, rows.Err()
}

// DeleteBackup removes a backup metadata record by ID.
func (s *Store) DeleteBackup(ctx context.Context, id string) error {
	res, err := s.db.ExecContext(ctx, `DELETE FROM backups WHERE id = ?`, id)
	if err != nil {
		return err
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if affected == 0 {
		return ErrNotFound
	}
	return nil
}

type rowScanner interface {
	Scan(dest ...any) error
}

func scanInstance(s rowScanner) (*Instance, error) {
	var inst Instance
	var eulaInt, autoInt int
	var createdStr, updatedStr string

	err := s.Scan(
		&inst.ID,
		&inst.Name,
		&inst.Icon,
		&inst.Notes,
		&inst.Engine,
		&inst.MCVersion,
		&inst.Port,
		&inst.RAMMB,
		&inst.JVMArgs,
		&inst.JavaPath,
		&eulaInt,
		&autoInt,
		&createdStr,
		&updatedStr,
	)
	if err != nil {
		return nil, err
	}

	inst.EULAAccepted = eulaInt != 0
	inst.AutoStart = autoInt != 0
	if inst.CreatedAt, err = parseTime(createdStr); err != nil {
		return nil, err
	}
	if inst.UpdatedAt, err = parseTime(updatedStr); err != nil {
		return nil, err
	}
	return &inst, nil
}

func boolToInt(b bool) int {
	if b {
		return 1
	}
	return 0
}

func formatTime(t time.Time) string {
	return t.UTC().Format(time.RFC3339Nano)
}

func parseTime(s string) (time.Time, error) {
	t, err := time.Parse(time.RFC3339Nano, s)
	if err != nil {
		return time.Time{}, fmt.Errorf("parse timestamp %q: %w", s, err)
	}
	return t, nil
}
