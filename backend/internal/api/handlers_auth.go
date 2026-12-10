package api

import (
	"errors"
	"net/http"

	"github.com/patrickwahler/redberry/internal/auth"
)

type authCredentialsRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

type authDisableRequest struct {
	Password string `json:"password"`
}

func (s *Server) handleAuthStatus(w http.ResponseWriter, r *http.Request) {
	st, err := s.deps.Auth.Status(r.Context(), r)
	if err != nil {
		s.logger.Error("failed to read auth status", "error", err)
		writeError(w, http.StatusInternalServerError, "failed to read authentication status")
		return
	}
	writeJSON(w, http.StatusOK, st)
}

func (s *Server) handleAuthSetup(w http.ResponseWriter, r *http.Request) {
	var req authCredentialsRequest
	if err := decodeJSON(w, r, &req); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if err := s.deps.Auth.Setup(r.Context(), w, r, req.Username, req.Password); err != nil {
		switch {
		case errors.Is(err, auth.ErrAlreadyEnabled):
			writeError(w, http.StatusConflict, err.Error())
		case errors.Is(err, auth.ErrInvalidUsername), errors.Is(err, auth.ErrWeakPassword):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			s.logger.Error("auth setup failed", "error", err)
			writeError(w, http.StatusInternalServerError, "failed to enable authentication")
		}
		return
	}

	writeJSON(w, http.StatusOK, auth.Status{
		Enabled:       true,
		Authenticated: true,
		Username:      req.Username,
	})
}

func (s *Server) handleAuthLogin(w http.ResponseWriter, r *http.Request) {
	var req authCredentialsRequest
	if err := decodeJSON(w, r, &req); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if err := s.deps.Auth.Login(r.Context(), w, r, req.Username, req.Password); err != nil {
		if errors.Is(err, auth.ErrInvalidCredentials) {
			writeError(w, http.StatusUnauthorized, err.Error())
			return
		}
		s.logger.Error("auth login failed", "error", err)
		writeError(w, http.StatusInternalServerError, "login failed")
		return
	}

	writeJSON(w, http.StatusOK, auth.Status{
		Enabled:       true,
		Authenticated: true,
		Username:      req.Username,
	})
}

func (s *Server) handleAuthLogout(w http.ResponseWriter, r *http.Request) {
	_ = s.deps.Auth.Logout(r.Context(), w, r)
	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

func (s *Server) handleAuthDisable(w http.ResponseWriter, r *http.Request) {
	var req authDisableRequest
	_ = decodeJSON(w, r, &req) // optional body

	if err := s.deps.Auth.Disable(r.Context(), w, r, req.Password); err != nil {
		if errors.Is(err, auth.ErrInvalidCredentials) {
			writeError(w, http.StatusUnauthorized, err.Error())
			return
		}
		s.logger.Error("auth disable failed", "error", err)
		writeError(w, http.StatusInternalServerError, "failed to disable authentication")
		return
	}

	writeJSON(w, http.StatusOK, auth.Status{
		Enabled:       false,
		Authenticated: true,
	})
}
