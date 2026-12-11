package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/patrickwahler/redberry/internal/addons"
	"github.com/patrickwahler/redberry/internal/api"
	"github.com/patrickwahler/redberry/internal/auth"
	"github.com/patrickwahler/redberry/internal/backups"
	"github.com/patrickwahler/redberry/internal/config"
	"github.com/patrickwahler/redberry/internal/instances"
	"github.com/patrickwahler/redberry/internal/ramguard"
	"github.com/patrickwahler/redberry/internal/store"
	"github.com/patrickwahler/redberry/internal/telemetry"
	"github.com/patrickwahler/redberry/internal/updater"
	"github.com/patrickwahler/redberry/internal/versions"
)

// version can be injected at build time via -ldflags "-X main.version=v1.0.0".
var version = ""

func main() {
	os.Exit(run(os.Args[1:]))
}

func run(args []string) int {
	if version != "" {
		config.Version = version
	}
	cfg, err := config.Load(args)
	if err != nil {
		if errors.Is(err, flag.ErrHelp) {
			return 0
		}
		fmt.Fprintf(os.Stderr, "redberry: configuration error: %v\n", err)
		return 2
	}

	if cfg.ShowVersion {
		fmt.Printf("RedBerry %s\n", config.Version)
		return 0
	}

	logger := slog.New(slog.NewTextHandler(os.Stdout, &slog.HandlerOptions{
		Level: slog.LevelInfo,
	}))

	if err := cfg.EnsureDirs(); err != nil {
		logger.Error("failed to initialize data directories", "data_dir", cfg.DataDir, "error", err)
		return 1
	}

	st, err := store.Open(cfg.DBPath())
	if err != nil {
		logger.Error("failed to open sqlite database", "db_path", cfg.DBPath(), "error", err)
		return 1
	}
	defer func() {
		if cerr := st.Close(); cerr != nil {
			logger.Error("failed to close database cleanly", "error", cerr)
		}
	}()

	if cfg.ResetAuth {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		if err := st.ResetAuth(ctx); err != nil {
			logger.Error("failed to reset authentication", "error", err)
			return 1
		}
		fmt.Println("Authentication has been disabled, credentials cleared, and all active sessions revoked.")
		return 0
	}

	collector := telemetry.NewCollector(cfg.DataDir)
	guard := ramguard.New(collector, st.GetSystemRAMBufferMB)
	verProvider := versions.NewProvider()
	authSvc := auth.NewService(st)
	instMgr := instances.NewManager(cfg.InstancesDir(), st, guard, verProvider, logger)
	addonsMgr := addons.NewManager(instMgr, addons.Options{Logger: logger})
	backupTarget := backups.NewLocalTarget(cfg.BackupsDir())
	backupMgr := backups.NewManager(st, instMgr, backupTarget)

	restartCh := make(chan struct{}, 1)
	upd := updater.New(updater.Options{
		CurrentVersion: config.Version,
		OptDir:         cfg.OptDir,
		DataDir:        cfg.DataDir,
		Logger:         logger,
		OnRestart: func() {
			select {
			case restartCh <- struct{}{}:
			default:
			}
		},
	})

	apiServer := api.NewServer(api.Dependencies{
		Config:    cfg,
		Store:     st,
		Telemetry: collector,
		RAMGuard:  guard,
		Versions:  verProvider,
		Auth:      authSvc,
		Instances: instMgr,
		Addons:    addonsMgr,
		Backups:   backupMgr,
		Updater:   upd,
		Logger:    logger,
	})

	httpServer := &http.Server{
		Addr:              cfg.Addr,
		Handler:           apiServer.Handler(),
		ReadHeaderTimeout: 10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	errCh := make(chan error, 1)
	go func() {
		logger.Info("starting RedBerry daemon",
			"version", config.Version,
			"addr", cfg.Addr,
			"data_dir", cfg.DataDir,
			"opt_dir", cfg.OptDir,
		)
		if err := httpServer.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
		}
		close(errCh)
	}()

	select {
	case err := <-errCh:
		if err != nil {
			logger.Error("HTTP server failed", "error", err)
			return 1
		}
	case <-restartCh:
		logger.Info("OTA update applied; waiting briefly for HTTP response flush before graceful restart")
		time.Sleep(300 * time.Millisecond)
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()

		instMgr.ShutdownAll(shutdownCtx)

		if err := httpServer.Shutdown(shutdownCtx); err != nil {
			logger.Error("graceful HTTP shutdown failed during update restart", "error", err)
		}
		logger.Info("exiting for systemd restart into updated binary", "exit_code", updater.ExitCodeRestartForUpdate)
		return updater.ExitCodeRestartForUpdate
	case <-ctx.Done():
		logger.Info("shutdown signal received, stopping running Minecraft instances and HTTP server")
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()

		instMgr.ShutdownAll(shutdownCtx)

		if err := httpServer.Shutdown(shutdownCtx); err != nil {
			logger.Error("graceful HTTP shutdown failed", "error", err)
			return 1
		}
		logger.Info("RedBerry daemon stopped cleanly")
	}

	return 0
}
