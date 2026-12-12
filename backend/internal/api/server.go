package api

import (
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"

	"github.com/patrickwahler/redberry/internal/addons"
	"github.com/patrickwahler/redberry/internal/auth"
	"github.com/patrickwahler/redberry/internal/backups"
	"github.com/patrickwahler/redberry/internal/config"
	"github.com/patrickwahler/redberry/internal/instances"
	"github.com/patrickwahler/redberry/internal/ramguard"
	"github.com/patrickwahler/redberry/internal/store"
	"github.com/patrickwahler/redberry/internal/telemetry"
	"github.com/patrickwahler/redberry/internal/updater"
	"github.com/patrickwahler/redberry/internal/versions"
	"github.com/patrickwahler/redberry/internal/webui"
)

const (
	cspHeaderValue   = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://cdn.modrinth.com; connect-src 'self' ws: wss:; font-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
	maxJSONBodyBytes = 1 * 1024 * 1024 // 1 MiB
)

// Dependencies bundles the core services injected into the HTTP API server.
type Dependencies struct {
	Config    *config.Config
	Store     *store.Store
	Telemetry *telemetry.Collector
	RAMGuard  *ramguard.Guard
	Versions  *versions.Provider
	Auth      *auth.Service
	Instances *instances.Manager
	Addons    *addons.Manager
	Backups   *backups.Manager
	Updater   *updater.Updater
	Logger    *slog.Logger
}

// Server exposes the RedBerry HTTP API and embedded Web UI.
type Server struct {
	deps      Dependencies
	mux       *http.ServeMux
	logger    *slog.Logger
	changelog *changelogCache
}

// NewServer constructs a configured API Server with security and auth middleware.
func NewServer(deps Dependencies) *Server {
	logger := deps.Logger
	if logger == nil {
		logger = slog.Default()
	}

	if deps.Addons == nil && deps.Instances != nil {
		deps.Addons = addons.NewManager(deps.Instances, addons.Options{Logger: logger})
	}

	s := &Server{
		deps:      deps,
		mux:       http.NewServeMux(),
		logger:    logger,
		changelog: &changelogCache{},
	}
	s.registerRoutes()
	return s
}

// Handler returns the root http.Handler wrapped with security headers and opt-in auth middleware.
func (s *Server) Handler() http.Handler {
	var h http.Handler = s.mux
	if s.deps.Auth != nil {
		h = s.deps.Auth.Middleware(h)
	}
	return securityHeadersMiddleware(h)
}

func (s *Server) registerRoutes() {
	// Health & System
	s.mux.HandleFunc("GET /api/health", s.handleHealth)
	s.mux.HandleFunc("GET /api/system/metrics", s.handleSystemMetrics)
	s.mux.HandleFunc("GET /api/system/stream", s.handleSystemStream)
	s.mux.HandleFunc("GET /api/system/network", s.handleGetNetwork)
	s.mux.HandleFunc("PUT /api/system/hostname", s.handleUpdateHostname)
	s.mux.HandleFunc("GET /api/system/changelog", s.handleGetChangelog)
	s.mux.HandleFunc("GET /api/settings", s.handleGetSettings)
	s.mux.HandleFunc("PUT /api/settings", s.handleUpdateSettings)

	// Opt-in Auth
	s.mux.HandleFunc("GET /api/auth/status", s.handleAuthStatus)
	s.mux.HandleFunc("POST /api/auth/setup", s.handleAuthSetup)
	s.mux.HandleFunc("POST /api/auth/login", s.handleAuthLogin)
	s.mux.HandleFunc("POST /api/auth/logout", s.handleAuthLogout)
	s.mux.HandleFunc("POST /api/auth/disable", s.handleAuthDisable)

	// Versions
	s.mux.HandleFunc("GET /api/versions", s.handleVersions)

	// Instances CRUD & Lifecycle
	s.mux.HandleFunc("GET /api/instances", s.handleListInstances)
	s.mux.HandleFunc("POST /api/instances", s.handleCreateInstance)
	s.mux.HandleFunc("GET /api/instances/{id}", s.handleGetInstance)
	s.mux.HandleFunc("PUT /api/instances/{id}", s.handleUpdateInstance)
	s.mux.HandleFunc("DELETE /api/instances/{id}", s.handleDeleteInstance)

	s.mux.HandleFunc("POST /api/instances/{id}/start", s.handleStartInstance)
	s.mux.HandleFunc("POST /api/instances/{id}/stop", s.handleStopInstance)
	s.mux.HandleFunc("POST /api/instances/{id}/restart", s.handleRestartInstance)
	s.mux.HandleFunc("POST /api/instances/{id}/command", s.handleSendCommand)
	s.mux.HandleFunc("GET /api/instances/{id}/console", s.handleConsoleStream)

	// Minecraft Config
	s.mux.HandleFunc("GET /api/minecraft/properties-schema", s.handlePropertiesSchema)
	s.mux.HandleFunc("GET /api/instances/{id}/properties", s.handleGetProperties)
	s.mux.HandleFunc("PUT /api/instances/{id}/properties", s.handleUpdateProperties)
	s.mux.HandleFunc("GET /api/instances/{id}/lists/{type}", s.handleGetList)
	s.mux.HandleFunc("PUT /api/instances/{id}/lists/{type}", s.handleUpdateList)

	// Plugins & Mods (Addons)
	s.mux.HandleFunc("GET /api/instances/{id}/addons", s.handleListAddons)
	s.mux.HandleFunc("POST /api/instances/{id}/addons/upload", s.handleUploadAddon)
	s.mux.HandleFunc("POST /api/instances/{id}/addons/{filename}/toggle", s.handleToggleAddon)
	s.mux.HandleFunc("DELETE /api/instances/{id}/addons/{filename}", s.handleDeleteAddon)
	s.mux.HandleFunc("GET /api/instances/{id}/addons/search", s.handleSearchAddons)
	s.mux.HandleFunc("POST /api/instances/{id}/addons/install", s.handleInstallAddon)

	// Backups & World Import
	s.mux.HandleFunc("GET /api/instances/{id}/backups", s.handleListBackups)
	s.mux.HandleFunc("POST /api/instances/{id}/backups", s.handleCreateBackup)
	s.mux.HandleFunc("POST /api/instances/{id}/backups/{backupId}/restore", s.handleRestoreBackup)
	s.mux.HandleFunc("DELETE /api/instances/{id}/backups/{backupId}", s.handleDeleteBackup)
	s.mux.HandleFunc("POST /api/instances/{id}/world/import", s.handleImportWorld)

	// OTA Updater
	s.mux.HandleFunc("GET /api/updater/status", s.handleUpdaterStatus)
	s.mux.HandleFunc("POST /api/updater/apply", s.handleUpdaterApply)

	// Embedded Web UI (SPA + fallback)
	s.mux.Handle("/", webui.Handler())
}

func securityHeadersMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("Content-Security-Policy", cspHeaderValue)
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("X-Frame-Options", "DENY")
		h.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		h.Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
		next.ServeHTTP(w, r)
	})
}

func decodeJSON(w http.ResponseWriter, r *http.Request, dst any) error {
	r.Body = http.MaxBytesReader(w, r.Body, maxJSONBodyBytes)
	dec := json.NewDecoder(r.Body)
	if err := dec.Decode(dst); err != nil {
		if errors.Is(err, io.EOF) {
			return errors.New("request body cannot be empty")
		}
		return err
	}
	return nil
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	enc := json.NewEncoder(w)
	enc.SetEscapeHTML(true)
	_ = enc.Encode(payload)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{
		"error": message,
	})
}
