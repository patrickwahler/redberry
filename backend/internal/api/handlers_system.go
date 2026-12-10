package api

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/patrickwahler/redberry/internal/config"
	"github.com/patrickwahler/redberry/internal/instances"
	"github.com/patrickwahler/redberry/internal/store"
	"github.com/patrickwahler/redberry/internal/telemetry"
	"github.com/patrickwahler/redberry/internal/versions"
)

func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
	dbStatus := "ok"
	if s.deps.Store != nil {
		if err := s.deps.Store.Ping(r.Context()); err != nil {
			dbStatus = "error"
			s.logger.Error("health check database ping failed", "error", err)
			writeJSON(w, http.StatusServiceUnavailable, map[string]any{
				"status":   "degraded",
				"database": dbStatus,
				"version":  config.Version,
				"time":     time.Now().UTC(),
			})
			return
		}
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"status":   "ok",
		"database": dbStatus,
		"version":  config.Version,
		"time":     time.Now().UTC(),
	})
}

func (s *Server) handleSystemMetrics(w http.ResponseWriter, r *http.Request) {
	metrics, err := s.deps.Telemetry.Collect(r.Context())
	if err != nil {
		s.logger.Error("failed to collect system metrics", "error", err)
		writeError(w, http.StatusInternalServerError, "failed to collect system metrics")
		return
	}

	writeJSON(w, http.StatusOK, metrics)
}

type systemStreamPayload struct {
	Metrics   *telemetry.Metrics       `json:"metrics"`
	Instances []instances.InstanceView `json:"instances"`
	Timestamp time.Time                `json:"timestamp"`
}

func (s *Server) handleSystemStream(w http.ResponseWriter, r *http.Request) {
	flusher, ok := w.(http.Flusher)
	if !ok {
		writeError(w, http.StatusInternalServerError, "streaming unsupported")
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("X-Accel-Buffering", "no")

	sendSnapshot := func() bool {
		metrics, err := s.deps.Telemetry.Collect(r.Context())
		if err != nil {
			return false
		}
		var instViews []instances.InstanceView
		if s.deps.Instances != nil {
			instViews, _ = s.deps.Instances.List(r.Context())
		}
		if instViews == nil {
			instViews = []instances.InstanceView{}
		}

		payload := systemStreamPayload{
			Metrics:   metrics,
			Instances: instViews,
			Timestamp: time.Now().UTC(),
		}
		b, err := json.Marshal(payload)
		if err != nil {
			return false
		}
		if _, err := fmt.Fprintf(w, "event: snapshot\ndata: %s\n\n", b); err != nil {
			return false
		}
		flusher.Flush()
		return true
	}

	if !sendSnapshot() {
		return
	}

	ticker := time.NewTicker(2 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-r.Context().Done():
			return
		case <-ticker.C:
			if !sendSnapshot() {
				return
			}
		}
	}
}

func (s *Server) handleGetSettings(w http.ResponseWriter, r *http.Request) {
	all, err := s.deps.Store.GetAllSettings(r.Context())
	if err != nil {
		s.logger.Error("failed to read settings", "error", err)
		writeError(w, http.StatusInternalServerError, "failed to load settings")
		return
	}

	// Never expose password hash.
	delete(all, store.SettingAuthPasswordHash)
	writeJSON(w, http.StatusOK, all)
}

type updateSettingsRequest struct {
	SystemRAMBufferMB *uint64 `json:"system_ram_buffer_mb,omitempty"`
	Theme             *string `json:"theme,omitempty"`
}

func (s *Server) handleUpdateSettings(w http.ResponseWriter, r *http.Request) {
	var req updateSettingsRequest
	if err := decodeJSON(w, r, &req); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if req.SystemRAMBufferMB != nil {
		if *req.SystemRAMBufferMB < 128 || *req.SystemRAMBufferMB > 16384 {
			writeError(w, http.StatusBadRequest, "system_ram_buffer_mb must be between 128 and 16384")
			return
		}
		if err := s.deps.Store.SetSetting(r.Context(), store.SettingSystemRAMBufferMB, strconv.FormatUint(*req.SystemRAMBufferMB, 10)); err != nil {
			writeError(w, http.StatusInternalServerError, "failed to update system_ram_buffer_mb")
			return
		}
	}

	if req.Theme != nil {
		theme := strings.ToLower(strings.TrimSpace(*req.Theme))
		if theme != "system" && theme != "light" && theme != "dark" {
			writeError(w, http.StatusBadRequest, "theme must be 'system', 'light', or 'dark'")
			return
		}
		if err := s.deps.Store.SetSetting(r.Context(), store.SettingTheme, theme); err != nil {
			writeError(w, http.StatusInternalServerError, "failed to update theme")
			return
		}
	}

	s.handleGetSettings(w, r)
}

func (s *Server) handleVersions(w http.ResponseWriter, r *http.Request) {
	engine := strings.TrimSpace(r.URL.Query().Get("engine"))
	if engine == "" {
		engine = versions.EngineVanilla
	}

	snapshots := false
	if raw := strings.TrimSpace(r.URL.Query().Get("snapshots")); raw != "" {
		parsed, err := strconv.ParseBool(raw)
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid 'snapshots' query parameter: must be true or false")
			return
		}
		snapshots = parsed
	}

	list, err := s.deps.Versions.ListVersions(r.Context(), engine, snapshots)
	if err != nil {
		if errors.Is(err, versions.ErrInvalidEngine) {
			writeError(w, http.StatusBadRequest, err.Error())
			return
		}
		s.logger.Error("failed to fetch versions", "engine", engine, "error", err)
		writeError(w, http.StatusBadGateway, "failed to fetch versions from upstream API")
		return
	}

	writeJSON(w, http.StatusOK, list)
}
