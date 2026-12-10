package api

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/patrickwahler/redberry/internal/instances"
	"github.com/patrickwahler/redberry/internal/store"
	"github.com/patrickwahler/redberry/internal/versions"
)

func (s *Server) handleListInstances(w http.ResponseWriter, r *http.Request) {
	list, err := s.deps.Instances.List(r.Context())
	if err != nil {
		s.logger.Error("failed to list instances", "error", err)
		writeError(w, http.StatusInternalServerError, "failed to list instances")
		return
	}
	if list == nil {
		list = []instances.InstanceView{}
	}
	writeJSON(w, http.StatusOK, list)
}

func (s *Server) handleCreateInstance(w http.ResponseWriter, r *http.Request) {
	var in instances.CreateInput
	if err := decodeJSON(w, r, &in); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	view, err := s.deps.Instances.Create(r.Context(), in)
	if err != nil {
		switch {
		case errors.Is(err, instances.ErrPortInUse):
			writeError(w, http.StatusConflict, err.Error())
		case errors.Is(err, instances.ErrInvalidID), errors.Is(err, versions.ErrInvalidEngine):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			writeError(w, http.StatusBadRequest, err.Error())
		}
		return
	}

	writeJSON(w, http.StatusCreated, view)
}

func (s *Server) handleGetInstance(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	view, err := s.deps.Instances.Get(r.Context(), id)
	if err != nil {
		handleInstanceLookupError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, view)
}

func (s *Server) handleUpdateInstance(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	var in instances.UpdateInput
	if err := decodeJSON(w, r, &in); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	view, err := s.deps.Instances.Update(r.Context(), id, in)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			writeError(w, http.StatusNotFound, "instance not found")
		case errors.Is(err, instances.ErrPortInUse):
			writeError(w, http.StatusConflict, err.Error())
		case errors.Is(err, instances.ErrInvalidID):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			writeError(w, http.StatusBadRequest, err.Error())
		}
		return
	}

	writeJSON(w, http.StatusOK, view)
}

func (s *Server) handleDeleteInstance(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	err := s.deps.Instances.Delete(r.Context(), id)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			writeError(w, http.StatusNotFound, "instance not found")
		case errors.Is(err, instances.ErrInstanceRunning):
			writeError(w, http.StatusConflict, "stop the instance before deleting it")
		case errors.Is(err, instances.ErrInvalidID):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			s.logger.Error("failed to delete instance", "instance", id, "error", err)
			writeError(w, http.StatusInternalServerError, "failed to delete instance")
		}
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"deleted": true})
}

func (s *Server) handleStartInstance(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	err := s.deps.Instances.Start(r.Context(), id)
	if err != nil {
		var ramErr *instances.InsufficientRAMError
		if errors.As(err, &ramErr) {
			running := ramErr.RunningInstances
			if running == nil {
				running = []instances.RunningInstanceSummary{}
			}
			writeJSON(w, http.StatusConflict, map[string]any{
				"code":              "INSUFFICIENT_RAM",
				"error":             ramErr.Decision.Reason,
				"reason":            ramErr.Decision.Reason,
				"suggested_action":  ramErr.Decision.SuggestedAction,
				"decision":          ramErr.Decision,
				"running_instances": running,
			})
			return
		}

		switch {
		case errors.Is(err, store.ErrNotFound):
			writeError(w, http.StatusNotFound, "instance not found")
		case errors.Is(err, instances.ErrInvalidID):
			writeError(w, http.StatusBadRequest, err.Error())
		case errors.Is(err, instances.ErrEULANotAccepted):
			writeJSON(w, http.StatusBadRequest, map[string]string{
				"code":  "EULA_NOT_ACCEPTED",
				"error": err.Error(),
			})
		case errors.Is(err, instances.ErrInstanceRunning), errors.Is(err, instances.ErrInstanceBusy), errors.Is(err, instances.ErrServerJarMissing):
			writeError(w, http.StatusConflict, err.Error())
		default:
			s.logger.Error("failed to start instance", "instance", id, "error", err)
			writeError(w, http.StatusInternalServerError, err.Error())
		}
		return
	}

	view, err := s.deps.Instances.Get(r.Context(), id)
	if err != nil {
		writeJSON(w, http.StatusOK, map[string]string{"status": instances.StatusStarting})
		return
	}
	writeJSON(w, http.StatusOK, view)
}

func (s *Server) handleStopInstance(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	err := s.deps.Instances.Stop(r.Context(), id)
	if err != nil {
		switch {
		case errors.Is(err, instances.ErrInvalidID):
			writeError(w, http.StatusBadRequest, err.Error())
		case errors.Is(err, instances.ErrInstanceNotRunning):
			writeError(w, http.StatusConflict, err.Error())
		default:
			s.logger.Error("failed to stop instance", "instance", id, "error", err)
			writeError(w, http.StatusInternalServerError, err.Error())
		}
		return
	}
	view, err := s.deps.Instances.Get(r.Context(), id)
	if err != nil {
		writeJSON(w, http.StatusOK, map[string]string{"status": instances.StatusStopped})
		return
	}
	writeJSON(w, http.StatusOK, view)
}

func (s *Server) handleRestartInstance(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	err := s.deps.Instances.Restart(r.Context(), id)
	if err != nil {
		var ramErr *instances.InsufficientRAMError
		if errors.As(err, &ramErr) {
			running := ramErr.RunningInstances
			if running == nil {
				running = []instances.RunningInstanceSummary{}
			}
			writeJSON(w, http.StatusConflict, map[string]any{
				"code":              "INSUFFICIENT_RAM",
				"error":             ramErr.Decision.Reason,
				"reason":            ramErr.Decision.Reason,
				"suggested_action":  ramErr.Decision.SuggestedAction,
				"decision":          ramErr.Decision,
				"running_instances": running,
			})
			return
		}
		switch {
		case errors.Is(err, store.ErrNotFound):
			writeError(w, http.StatusNotFound, "instance not found")
		case errors.Is(err, instances.ErrInvalidID), errors.Is(err, instances.ErrEULANotAccepted):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			writeError(w, http.StatusInternalServerError, err.Error())
		}
		return
	}
	view, _ := s.deps.Instances.Get(r.Context(), id)
	writeJSON(w, http.StatusOK, view)
}

type sendCommandRequest struct {
	Command string `json:"command"`
}

func (s *Server) handleSendCommand(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	var req sendCommandRequest
	if err := decodeJSON(w, r, &req); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if err := s.deps.Instances.SendCommand(id, req.Command); err != nil {
		switch {
		case errors.Is(err, instances.ErrInstanceNotRunning):
			writeError(w, http.StatusConflict, err.Error())
		default:
			writeError(w, http.StatusBadRequest, err.Error())
		}
		return
	}

	writeJSON(w, http.StatusOK, map[string]bool{"sent": true})
}

func (s *Server) handleConsoleStream(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if _, err := s.deps.Instances.Get(r.Context(), id); err != nil {
		handleInstanceLookupError(w, err)
		return
	}

	flusher, ok := w.(http.Flusher)
	if !ok {
		writeError(w, http.StatusInternalServerError, "streaming unsupported")
		return
	}

	history, ch, unsub, err := s.deps.Instances.SubscribeConsole(id)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	defer unsub()

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("X-Accel-Buffering", "no")

	sendLine := func(entry instances.ConsoleLine) bool {
		b, err := json.Marshal(entry)
		if err != nil {
			return false
		}
		if _, err := fmt.Fprintf(w, "event: line\ndata: %s\n\n", b); err != nil {
			return false
		}
		flusher.Flush()
		return true
	}

	for _, entry := range history {
		if !sendLine(entry) {
			return
		}
	}

	keepalive := time.NewTicker(15 * time.Second)
	defer keepalive.Stop()

	for {
		select {
		case <-r.Context().Done():
			return
		case entry, open := <-ch:
			if !open {
				return
			}
			if !sendLine(entry) {
				return
			}
		case <-keepalive.C:
			if _, err := fmt.Fprint(w, ": keepalive\n\n"); err != nil {
				return
			}
			flusher.Flush()
		}
	}
}

func handleInstanceLookupError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, store.ErrNotFound):
		writeError(w, http.StatusNotFound, "instance not found")
	case errors.Is(err, instances.ErrInvalidID):
		writeError(w, http.StatusBadRequest, err.Error())
	default:
		writeError(w, http.StatusInternalServerError, "failed to load instance")
	}
}
