package config

import (
	"flag"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

// Version is overridden at build time via -ldflags.
var Version = "0.1.0-dev"

const (
	DefaultAddr   = ":8080"
	DefaultData   = "./data"
	DefaultOptDir = "/opt/redberry"
)

// Config holds runtime configuration for the RedBerry daemon.
// It enforces strict separation between application files (OptDir)
// and persistent user/server data (DataDir).
type Config struct {
	Addr        string
	DataDir     string
	OptDir      string
	ResetAuth   bool
	ShowVersion bool
}

// Load parses CLI flags and environment variables into a Config.
// Precedence: CLI flags > environment variables > defaults.
func Load(args []string) (*Config, error) {
	defaultAddr := envOrDefault("REDBERRY_ADDR", DefaultAddr)
	defaultData := envOrDefault("REDBERRY_DATA_DIR", DefaultData)
	defaultOpt := envOrDefault("REDBERRY_OPT_DIR", DefaultOptDir)

	cfg := &Config{}
	fs := flag.NewFlagSet("redberry", flag.ContinueOnError)
	fs.StringVar(&cfg.Addr, "addr", defaultAddr, "HTTP listen address (env: REDBERRY_ADDR)")
	fs.StringVar(&cfg.DataDir, "data-dir", defaultData, "Persistent data directory for DB, instances, and backups (env: REDBERRY_DATA_DIR)")
	fs.StringVar(&cfg.OptDir, "opt-dir", defaultOpt, "Application installation directory (env: REDBERRY_OPT_DIR)")
	fs.BoolVar(&cfg.ResetAuth, "reset-auth", false, "Disable authentication, clear stored credentials, and revoke all sessions")
	fs.BoolVar(&cfg.ShowVersion, "version", false, "Print version information and exit")

	if err := fs.Parse(args); err != nil {
		return nil, err
	}

	cfg.Addr = strings.TrimSpace(cfg.Addr)
	if cfg.Addr == "" {
		return nil, fmt.Errorf("listen address cannot be empty")
	}

	cfg.DataDir = strings.TrimSpace(cfg.DataDir)
	if cfg.DataDir == "" {
		return nil, fmt.Errorf("data-dir cannot be empty")
	}

	absData, err := filepath.Abs(cfg.DataDir)
	if err != nil {
		return nil, fmt.Errorf("resolve data-dir: %w", err)
	}
	cfg.DataDir = filepath.Clean(absData)
	cfg.OptDir = filepath.Clean(strings.TrimSpace(cfg.OptDir))

	return cfg, nil
}

// DBPath returns the SQLite database file path inside DataDir.
func (c *Config) DBPath() string {
	return filepath.Join(c.DataDir, "redberry.db")
}

// InstancesDir returns the directory where Minecraft server instances live.
func (c *Config) InstancesDir() string {
	return filepath.Join(c.DataDir, "instances")
}

// BackupsDir returns the directory where compressed world backups are stored.
func (c *Config) BackupsDir() string {
	return filepath.Join(c.DataDir, "backups")
}

// EnsureDirs creates the persistent data directory hierarchy if it does not exist.
func (c *Config) EnsureDirs() error {
	dirs := []string{
		c.DataDir,
		c.InstancesDir(),
		c.BackupsDir(),
	}
	for _, d := range dirs {
		if err := os.MkdirAll(d, 0o750); err != nil {
			return fmt.Errorf("create directory %q: %w", d, err)
		}
	}
	return nil
}

func envOrDefault(key, fallback string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return fallback
}
