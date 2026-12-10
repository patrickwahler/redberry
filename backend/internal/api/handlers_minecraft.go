package api

import (
	"encoding/json"
	"errors"
	"net/http"
	"path/filepath"
	"strconv"

	"github.com/patrickwahler/redberry/internal/instances"
	"github.com/patrickwahler/redberry/internal/minecraft"
)

func (s *Server) handlePropertiesSchema(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, minecraft.PropertiesSchema())
}

func (s *Server) handleGetProperties(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if _, err := s.deps.Instances.Get(r.Context(), id); err != nil {
		handleInstanceLookupError(w, err)
		return
	}

	dir, err := s.deps.Instances.InstanceDir(id)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	props, err := minecraft.ReadPropertiesWithDefaults(filepath.Join(dir, "server.properties"))
	if err != nil {
		s.logger.Error("failed to read server.properties", "instance", id, "error", err)
		writeError(w, http.StatusInternalServerError, "failed to read server.properties")
		return
	}
	writeJSON(w, http.StatusOK, props)
}

func (s *Server) handleUpdateProperties(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if _, err := s.deps.Instances.Get(r.Context(), id); err != nil {
		handleInstanceLookupError(w, err)
		return
	}

	var updates map[string]string
	if err := decodeJSON(w, r, &updates); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if err := minecraft.ValidateProperties(updates); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	// Keep SQLite port in sync and prevent port collisions if server-port is changed.
	if rawPort, ok := updates["server-port"]; ok {
		if port, err := strconv.Atoi(rawPort); err == nil {
			if _, err := s.deps.Instances.Update(r.Context(), id, instances.UpdateInput{Port: &port}); err != nil {
				if errors.Is(err, instances.ErrPortInUse) {
					writeError(w, http.StatusConflict, err.Error())
					return
				}
				writeError(w, http.StatusBadRequest, err.Error())
				return
			}
		}
	}

	dir, err := s.deps.Instances.InstanceDir(id)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	propPath := filepath.Join(dir, "server.properties")
	if err := minecraft.WriteProperties(propPath, updates); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	props, err := minecraft.ReadPropertiesWithDefaults(propPath)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to reload server.properties")
		return
	}
	writeJSON(w, http.StatusOK, props)
}

func (s *Server) handleGetList(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	listType := r.PathValue("type")

	if _, err := s.deps.Instances.Get(r.Context(), id); err != nil {
		handleInstanceLookupError(w, err)
		return
	}
	dir, err := s.deps.Instances.InstanceDir(id)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	raw, err := minecraft.ReadList(dir, listType)
	if err != nil {
		if errors.Is(err, minecraft.ErrInvalidListType) {
			writeError(w, http.StatusBadRequest, err.Error())
			return
		}
		s.logger.Error("failed to read minecraft list", "instance", id, "type", listType, "error", err)
		writeError(w, http.StatusInternalServerError, "failed to read list")
		return
	}

	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(raw)
}

func (s *Server) handleUpdateList(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	listType := r.PathValue("type")

	if _, err := s.deps.Instances.Get(r.Context(), id); err != nil {
		handleInstanceLookupError(w, err)
		return
	}
	dir, err := s.deps.Instances.InstanceDir(id)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	var payload json.RawMessage
	if err := decodeJSON(w, r, &payload); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if err := minecraft.WriteList(dir, listType, payload); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	raw, err := minecraft.ReadList(dir, listType)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to reload list")
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(raw)
}
