package api

import (
	"errors"
	"io"
	"net/http"
	"os"
	"strings"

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

func (s *Server) handleImportWorld(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")

	// Allow 2 GiB for the world archive plus 4 MiB headroom for multipart framing.
	r.Body = http.MaxBytesReader(w, r.Body, backups.MaxWorldUploadBytes+4*1024*1024)

	createBackup := true
	createBackupSet := false
	if raw := strings.TrimSpace(r.URL.Query().Get("create_backup")); raw != "" {
		createBackup = parseCreateBackupFlag(raw)
		createBackupSet = true
	}

	mr, err := r.MultipartReader()
	if err != nil {
		writeBackupError(w, http.StatusBadRequest, backups.CodeInvalidWorldArchive, "expected multipart/form-data upload")
		return
	}

	var spoolPath string
	var filename string
	defer func() {
		if spoolPath != "" {
			_ = os.Remove(spoolPath)
		}
	}()

	for {
		part, err := mr.NextPart()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			s.handleWorldImportError(w, id, err)
			return
		}

		switch part.FormName() {
		case "create_backup":
			raw, readErr := io.ReadAll(io.LimitReader(part, 64))
			_ = part.Close()
			if readErr != nil {
				s.handleWorldImportError(w, id, readErr)
				return
			}
			createBackup = parseCreateBackupFlag(string(raw))
			createBackupSet = true

		case "file":
			if spoolPath != "" {
				// Ignore duplicate file parts if one was already spooled.
				_ = part.Close()
				continue
			}

			filename = part.FileName()
			if createBackupSet {
				// Fast path: stream directly into ImportWorld without an extra spool file.
				res, importErr := s.deps.Backups.ImportWorld(r.Context(), id, filename, part, createBackup)
				_ = part.Close()
				if importErr != nil {
					s.handleWorldImportError(w, id, importErr)
					return
				}
				writeJSON(w, http.StatusOK, res)
				return
			}

			// Spool the file part to disk so any trailing create_backup field can still be read.
			spoolDir := ""
			if s.deps.Instances != nil {
				if dir, dirErr := s.deps.Instances.InstanceDir(id); dirErr == nil {
					if info, statErr := os.Stat(dir); statErr == nil && info.IsDir() {
						spoolDir = dir
					}
				}
			}
			tmp, tmpErr := os.CreateTemp(spoolDir, ".redberry-world-part-*")
			if tmpErr != nil {
				_ = part.Close()
				s.logger.Error("failed to create temp spool file for world import", "instance", id, "error", tmpErr)
				writeError(w, http.StatusInternalServerError, "failed to prepare world upload")
				return
			}
			spoolPath = tmp.Name()
			_, copyErr := io.Copy(tmp, io.LimitReader(part, backups.MaxWorldUploadBytes+1))
			closeTmpErr := tmp.Close()
			_ = part.Close()
			if copyErr != nil {
				s.handleWorldImportError(w, id, copyErr)
				return
			}
			if closeTmpErr != nil {
				s.logger.Error("failed to close temp spool file for world import", "instance", id, "error", closeTmpErr)
				writeError(w, http.StatusInternalServerError, "failed to prepare world upload")
				return
			}

		default:
			_ = part.Close()
		}
	}

	if spoolPath == "" {
		writeBackupError(w, http.StatusBadRequest, backups.CodeInvalidWorldArchive, "missing 'file' multipart field")
		return
	}

	f, err := os.Open(spoolPath)
	if err != nil {
		s.logger.Error("failed to reopen spooled world upload", "instance", id, "error", err)
		writeError(w, http.StatusInternalServerError, "failed to read uploaded world archive")
		return
	}
	res, importErr := s.deps.Backups.ImportWorld(r.Context(), id, filename, f, createBackup)
	_ = f.Close()
	if importErr != nil {
		s.handleWorldImportError(w, id, importErr)
		return
	}
	writeJSON(w, http.StatusOK, res)
}

func parseCreateBackupFlag(raw string) bool {
	v := strings.ToLower(strings.TrimSpace(raw))
	return v != "false" && v != "0"
}

func (s *Server) handleWorldImportError(w http.ResponseWriter, instanceID string, err error) {
	var maxErr *http.MaxBytesError
	if errors.As(err, &maxErr) {
		writeBackupError(w, http.StatusBadRequest, backups.CodeInvalidWorldArchive, "Uploaded world archive exceeds maximum allowed size (2 GiB)")
		return
	}

	switch {
	case errors.Is(err, store.ErrNotFound):
		writeError(w, http.StatusNotFound, "instance not found")
	case errors.Is(err, instances.ErrInvalidID):
		writeError(w, http.StatusBadRequest, err.Error())
	case errors.Is(err, backups.ErrBackupRunning):
		writeBackupError(w, http.StatusConflict, backups.CodeInstanceRunning, err.Error())
	case errors.Is(err, backups.ErrInvalidWorldArchive), errors.Is(err, backups.ErrPathTraversal):
		writeBackupError(w, http.StatusBadRequest, backups.CodeInvalidWorldArchive, err.Error())
	default:
		s.logger.Error("failed to import world", "instance", instanceID, "error", err)
		writeError(w, http.StatusInternalServerError, "failed to import world")
	}
}

func writeBackupError(w http.ResponseWriter, status int, code, message string) {
	writeJSON(w, status, map[string]string{
		"error": message,
		"code":  code,
	})
}
