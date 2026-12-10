package api

import (
	"errors"
	"net/http"

	"github.com/patrickwahler/redberry/internal/backups"
	"github.com/patrickwahler/redberry/internal/instances"
	"github.com/patrickwahler/redberry/internal/store"
)

func (s *Server) handleListBackups(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	list, err := s.deps.Backups.ListBackups(r.Context(), id)
	if err != nil {
		handleInstanceLookupError(w, err)
		return
	}
	if list == nil {
		list = []store.Backup{}
	}
	writeJSON(w, http.StatusOK, list)
}

func (s *Server) handleCreateBackup(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	bak, err := s.deps.Backups.CreateBackup(r.Context(), id)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			writeError(w, http.StatusNotFound, "instance not found")
		case errors.Is(err, instances.ErrInvalidID):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			s.logger.Error("failed to create backup", "instance", id, "error", err)
			writeError(w, http.StatusInternalServerError, "failed to create backup")
		}
		return
	}
	writeJSON(w, http.StatusCreated, bak)
}

func (s *Server) handleRestoreBackup(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	backupID := r.PathValue("backupId")

	err := s.deps.Backups.RestoreBackup(r.Context(), id, backupID)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			writeError(w, http.StatusNotFound, "instance or backup not found")
		case errors.Is(err, backups.ErrBackupRunning):
			writeError(w, http.StatusConflict, err.Error())
		case errors.Is(err, backups.ErrPathTraversal), errors.Is(err, instances.ErrInvalidID):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			s.logger.Error("failed to restore backup", "instance", id, "backup", backupID, "error", err)
			writeError(w, http.StatusInternalServerError, "failed to restore backup")
		}
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"restored": true})
}

func (s *Server) handleDeleteBackup(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	backupID := r.PathValue("backupId")

	err := s.deps.Backups.DeleteBackup(r.Context(), id, backupID)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			writeError(w, http.StatusNotFound, "backup not found")
		case errors.Is(err, instances.ErrInvalidID):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			s.logger.Error("failed to delete backup", "instance", id, "backup", backupID, "error", err)
			writeError(w, http.StatusInternalServerError, "failed to delete backup")
		}
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"deleted": true})
}
