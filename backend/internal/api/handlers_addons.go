package api

import (
	"errors"
	"io"
	"net/http"
	"strconv"

	"github.com/patrickwahler/redberry/internal/addons"
	"github.com/patrickwahler/redberry/internal/instances"
	"github.com/patrickwahler/redberry/internal/store"
)

type installAddonRequest struct {
	ProjectID string `json:"project_id"`
}

func (s *Server) handleListAddons(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	res, err := s.deps.Addons.List(r.Context(), id)
	if err != nil {
		handleInstanceLookupError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, res)
}

func (s *Server) handleUploadAddon(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")

	// Allow 100 MiB for the JAR payload plus 2 MiB headroom for multipart headers/boundaries.
	r.Body = http.MaxBytesReader(w, r.Body, addons.MaxUploadBytes+2*1024*1024)

	mr, err := r.MultipartReader()
	if err != nil {
		writeAddonError(w, http.StatusBadRequest, addons.CodeInvalidJAR, "expected multipart/form-data upload")
		return
	}

	for {
		part, err := mr.NextPart()
		if errors.Is(err, io.EOF) {
			writeAddonError(w, http.StatusBadRequest, addons.CodeInvalidJAR, "missing 'file' multipart field")
			return
		}
		if err != nil {
			var maxErr *http.MaxBytesError
			if errors.As(err, &maxErr) {
				writeAddonError(w, http.StatusBadRequest, addons.CodeInvalidJAR, "uploaded file exceeds maximum allowed size of 100 MiB")
				return
			}
			writeAddonError(w, http.StatusBadRequest, addons.CodeInvalidJAR, "failed to read multipart upload")
			return
		}

		if part.FormName() != "file" {
			_ = part.Close()
			continue
		}

		filename := part.FileName()
		item, uploadErr := s.deps.Addons.Upload(r.Context(), id, filename, part)
		_ = part.Close()
		if uploadErr != nil {
			s.handleAddonError(w, "upload addon", id, uploadErr)
			return
		}

		writeJSON(w, http.StatusCreated, item)
		return
	}
}

func (s *Server) handleToggleAddon(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	filename := r.PathValue("filename")

	item, err := s.deps.Addons.Toggle(r.Context(), id, filename)
	if err != nil {
		s.handleAddonError(w, "toggle addon", id, err)
		return
	}
	writeJSON(w, http.StatusOK, item)
}

func (s *Server) handleDeleteAddon(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	filename := r.PathValue("filename")

	if err := s.deps.Addons.Delete(r.Context(), id, filename); err != nil {
		s.handleAddonError(w, "delete addon", id, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"deleted": true})
}

func (s *Server) handleSearchAddons(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	query := r.URL.Query().Get("q")
	limit := 12
	if rawLimit := r.URL.Query().Get("limit"); rawLimit != "" {
		if parsed, err := strconv.Atoi(rawLimit); err == nil && parsed > 0 {
			limit = parsed
		}
	}

	res, err := s.deps.Addons.Search(r.Context(), id, query, limit)
	if err != nil {
		s.handleAddonError(w, "search addons", id, err)
		return
	}
	writeJSON(w, http.StatusOK, res)
}

func (s *Server) handleInstallAddon(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	var req installAddonRequest
	if err := decodeJSON(w, r, &req); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	res, err := s.deps.Addons.Install(r.Context(), id, req.ProjectID)
	if err != nil {
		s.handleAddonError(w, "install addon", id, err)
		return
	}
	writeJSON(w, http.StatusCreated, res)
}

func (s *Server) handleAddonError(w http.ResponseWriter, op, instanceID string, err error) {
	var ae *addons.AddonError
	if errors.As(err, &ae) {
		status := http.StatusBadRequest
		if ae.Code == addons.CodeNoCompatibleVersion {
			status = http.StatusNotFound
		}
		writeAddonError(w, status, ae.Code, ae.Message)
		return
	}

	var maxErr *http.MaxBytesError
	if errors.As(err, &maxErr) {
		writeAddonError(w, http.StatusBadRequest, addons.CodeInvalidJAR, "uploaded file exceeds maximum allowed size of 100 MiB")
		return
	}

	switch {
	case errors.Is(err, store.ErrNotFound):
		writeError(w, http.StatusNotFound, "instance not found")
	case errors.Is(err, addons.ErrAddonNotFound):
		writeError(w, http.StatusNotFound, err.Error())
	case errors.Is(err, addons.ErrAddonConflict):
		writeError(w, http.StatusConflict, err.Error())
	case errors.Is(err, instances.ErrInvalidID):
		writeError(w, http.StatusBadRequest, err.Error())
	default:
		s.logger.Error("addon operation failed", "op", op, "instance", instanceID, "error", err)
		writeError(w, http.StatusBadGateway, err.Error())
	}
}

func writeAddonError(w http.ResponseWriter, status int, code, message string) {
	writeJSON(w, status, map[string]string{
		"error": message,
		"code":  code,
	})
}
