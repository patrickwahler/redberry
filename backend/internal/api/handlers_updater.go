package api

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/patrickwahler/redberry/internal/updater"
)

func (s *Server) handleUpdaterStatus(w http.ResponseWriter, r *http.Request) {
	if s.deps.Updater == nil {
		writeError(w, http.StatusServiceUnavailable, "updater service is not configured")
		return
	}

	refresh := false
	if raw := strings.TrimSpace(r.URL.Query().Get("refresh")); raw != "" {
		if parsed, err := strconv.ParseBool(raw); err == nil {
			refresh = parsed
		}
	}

	var (
		status *updater.Status
		err    error
	)
	if refresh {
		status, err = s.deps.Updater.CheckForUpdateForce(r.Context())
	} else {
		status, err = s.deps.Updater.CheckForUpdate(r.Context())
	}
	if err != nil {
		s.logger.Error("failed to check for updates", "error", err)
		writeError(w, http.StatusBadGateway, "failed to check for updates from GitHub Releases")
		return
	}

	writeJSON(w, http.StatusOK, status)
}

func (s *Server) handleUpdaterApply(w http.ResponseWriter, r *http.Request) {
	if s.deps.Updater == nil {
		writeError(w, http.StatusServiceUnavailable, "updater service is not configured")
		return
	}

	res, err := s.deps.Updater.ApplyUpdate(r.Context())
	if err != nil {
		switch {
		case errors.Is(err, updater.ErrSelfUpdateUnsupported):
			writeError(w, http.StatusNotImplemented, err.Error())
		case errors.Is(err, updater.ErrUpdateInProgress):
			writeError(w, http.StatusConflict, err.Error())
		case errors.Is(err, updater.ErrNoUpdateAvailable):
			writeError(w, http.StatusConflict, err.Error())
		case errors.Is(err, updater.ErrChecksumMismatch):
			writeError(w, http.StatusUnprocessableEntity, err.Error())
		case errors.Is(err, updater.ErrAssetNotFound), errors.Is(err, updater.ErrChecksumMissing):
			writeError(w, http.StatusBadGateway, err.Error())
		default:
			s.logger.Error("failed to apply OTA update", "error", err)
			writeError(w, http.StatusInternalServerError, "failed to apply update: "+err.Error())
		}
		return
	}

	writeJSON(w, http.StatusOK, res)
}
