package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/patrickwahler/redberry/internal/store"
	"golang.org/x/crypto/argon2"
)

const (
	SessionCookieName = "redberry_session"
	SessionTTL        = 7 * 24 * time.Hour

	// Argon2id parameters balanced for OWASP security and Raspberry Pi ARM64 performance.
	argonTime    uint32 = 3
	argonMemory  uint32 = 32 * 1024 // 32 MiB
	argonThreads uint8  = 2
	argonKeyLen  uint32 = 32
	argonSaltLen        = 16
)

var (
	ErrInvalidCredentials = errors.New("invalid username or password")
	ErrUnauthorized       = errors.New("authentication required")
	ErrWeakPassword       = errors.New("password must be at least 8 characters long")
	ErrInvalidUsername    = errors.New("username must be between 2 and 64 characters")
	ErrAlreadyEnabled     = errors.New("authentication is already enabled")
	ErrCSRFCheckFailed    = errors.New("CSRF validation failed")
)

// Status describes the current authentication configuration and caller session state.
type Status struct {
	Enabled       bool   `json:"enabled"`
	Authenticated bool   `json:"authenticated"`
	Username      string `json:"username,omitempty"`
}

// Service manages opt-in authentication, Argon2id password hashing, and SQLite sessions.
type Service struct {
	store *store.Store
}

// NewService creates a new authentication Service backed by Store.
func NewService(st *store.Store) *Service {
	return &Service{store: st}
}

// HashPassword hashes a plaintext password with Argon2id and a 16-byte random salt.
func HashPassword(password string) (string, error) {
	salt := make([]byte, argonSaltLen)
	if _, err := rand.Read(salt); err != nil {
		return "", fmt.Errorf("generate salt: %w", err)
	}
	hash := argon2.IDKey([]byte(password), salt, argonTime, argonMemory, argonThreads, argonKeyLen)
	b64Salt := base64.RawStdEncoding.EncodeToString(salt)
	b64Hash := base64.RawStdEncoding.EncodeToString(hash)
	return fmt.Sprintf("$argon2id$v=%d$m=%d,t=%d,p=%d$%s$%s",
		argon2.Version, argonMemory, argonTime, argonThreads, b64Salt, b64Hash), nil
}

// VerifyPassword compares a plaintext password against a PHC-formatted Argon2id hash.
func VerifyPassword(password, encoded string) (bool, error) {
	parts := strings.Split(encoded, "$")
	if len(parts) != 6 || parts[1] != "argon2id" {
		return false, fmt.Errorf("invalid argon2id hash format")
	}

	var version int
	if _, err := fmt.Sscanf(parts[2], "v=%d", &version); err != nil {
		return false, fmt.Errorf("parse argon2 version: %w", err)
	}

	var memory, iterations uint32
	var parallelism uint8
	if _, err := fmt.Sscanf(parts[3], "m=%d,t=%d,p=%d", &memory, &iterations, &parallelism); err != nil {
		return false, fmt.Errorf("parse argon2 params: %w", err)
	}

	salt, err := base64.RawStdEncoding.DecodeString(parts[4])
	if err != nil {
		return false, fmt.Errorf("decode salt: %w", err)
	}
	expectedHash, err := base64.RawStdEncoding.DecodeString(parts[5])
	if err != nil {
		return false, fmt.Errorf("decode hash: %w", err)
	}

	actualHash := argon2.IDKey([]byte(password), salt, iterations, memory, parallelism, uint32(len(expectedHash)))
	return subtle.ConstantTimeCompare(actualHash, expectedHash) == 1, nil
}

// IsEnabled returns whether opt-in authentication is currently enabled.
func (s *Service) IsEnabled(ctx context.Context) (bool, error) {
	v, err := s.store.GetSetting(ctx, store.SettingAuthEnabled)
	if errors.Is(err, store.ErrNotFound) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	return strings.EqualFold(strings.TrimSpace(v), "true"), nil
}

// Status returns whether auth is enabled and whether the current request is authenticated.
func (s *Service) Status(ctx context.Context, r *http.Request) (Status, error) {
	enabled, err := s.IsEnabled(ctx)
	if err != nil {
		return Status{}, err
	}
	if !enabled {
		return Status{Enabled: false, Authenticated: true}, nil
	}

	authed := s.isRequestAuthenticated(ctx, r)
	var username string
	if authed {
		username, _ = s.store.GetSetting(ctx, store.SettingAuthUsername)
	}
	return Status{
		Enabled:       true,
		Authenticated: authed,
		Username:      username,
	}, nil
}

// Setup enables opt-in authentication with the given username and password,
// and immediately creates a logged-in session for the caller.
func (s *Service) Setup(ctx context.Context, w http.ResponseWriter, r *http.Request, username, password string) error {
	enabled, err := s.IsEnabled(ctx)
	if err != nil {
		return err
	}
	if enabled {
		return ErrAlreadyEnabled
	}

	username = strings.TrimSpace(username)
	if len(username) < 2 || len(username) > 64 {
		return ErrInvalidUsername
	}
	if len(password) < 8 {
		return ErrWeakPassword
	}

	hash, err := HashPassword(password)
	if err != nil {
		return err
	}

	if err := s.store.SetSetting(ctx, store.SettingAuthUsername, username); err != nil {
		return err
	}
	if err := s.store.SetSetting(ctx, store.SettingAuthPasswordHash, hash); err != nil {
		return err
	}
	if err := s.store.SetSetting(ctx, store.SettingAuthEnabled, "true"); err != nil {
		return err
	}

	return s.issueSession(ctx, w, r)
}

// Login verifies credentials and issues an HttpOnly session cookie.
func (s *Service) Login(ctx context.Context, w http.ResponseWriter, r *http.Request, username, password string) error {
	enabled, err := s.IsEnabled(ctx)
	if err != nil {
		return err
	}
	if !enabled {
		return nil
	}

	storedUser, err := s.store.GetSetting(ctx, store.SettingAuthUsername)
	if err != nil {
		return ErrInvalidCredentials
	}
	storedHash, err := s.store.GetSetting(ctx, store.SettingAuthPasswordHash)
	if err != nil || storedHash == "" {
		return ErrInvalidCredentials
	}

	userMatch := subtle.ConstantTimeCompare([]byte(strings.TrimSpace(username)), []byte(storedUser)) == 1
	passMatch, err := VerifyPassword(password, storedHash)
	if err != nil || !userMatch || !passMatch {
		return ErrInvalidCredentials
	}

	_, _ = s.store.PurgeExpiredSessions(ctx, time.Now().UTC())
	return s.issueSession(ctx, w, r)
}

// Logout revokes the caller's session token and clears the session cookie.
func (s *Service) Logout(ctx context.Context, w http.ResponseWriter, r *http.Request) error {
	if cookie, err := r.Cookie(SessionCookieName); err == nil && cookie.Value != "" {
		_ = s.store.DeleteSession(ctx, hashToken(cookie.Value))
	}
	clearSessionCookie(w, r)
	return nil
}

// Disable turns off authentication, clears stored credentials, and revokes all sessions.
// When authentication is currently enabled, the current password is required.
func (s *Service) Disable(ctx context.Context, w http.ResponseWriter, r *http.Request, password string) error {
	enabled, err := s.IsEnabled(ctx)
	if err != nil {
		return err
	}
	if enabled {
		if password == "" {
			return ErrInvalidCredentials
		}
		storedHash, err := s.store.GetSetting(ctx, store.SettingAuthPasswordHash)
		if err != nil {
			return ErrInvalidCredentials
		}
		ok, err := VerifyPassword(password, storedHash)
		if err != nil || !ok {
			return ErrInvalidCredentials
		}
	}

	if err := s.store.ResetAuth(ctx); err != nil {
		return err
	}
	clearSessionCookie(w, r)
	return nil
}

// Middleware enforces opt-in authentication and CSRF checks on protected /api/* routes.
func (s *Service) Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Non-API routes (Web UI static assets) are always served so the login UI can load.
		if !strings.HasPrefix(r.URL.Path, "/api/") {
			next.ServeHTTP(w, r)
			return
		}

		enabled, err := s.IsEnabled(r.Context())
		if err != nil {
			writeAuthError(w, http.StatusInternalServerError, "failed to check authentication state")
			return
		}

		// Always enforce CSRF defense for state-changing API requests (even in Zero-Friction LAN mode)
		// to prevent cross-origin form/fetch attacks from websites visited on the same network.
		if isStateChangingMethod(r.Method) && !checkCSRF(r) {
			writeAuthError(w, http.StatusForbidden, ErrCSRFCheckFailed.Error())
			return
		}

		// Zero-Friction mode: auth disabled -> pass everything through.
		if !enabled {
			next.ServeHTTP(w, r)
			return
		}

		// Public API endpoints when auth is enabled.
		if isPublicAPIPath(r.URL.Path) {
			next.ServeHTTP(w, r)
			return
		}

		if !s.isRequestAuthenticated(r.Context(), r) {
			writeAuthError(w, http.StatusUnauthorized, ErrUnauthorized.Error())
			return
		}

		next.ServeHTTP(w, r)
	})
}

func (s *Service) issueSession(ctx context.Context, w http.ResponseWriter, r *http.Request) error {
	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return fmt.Errorf("generate session token: %w", err)
	}
	token := base64.RawURLEncoding.EncodeToString(raw)
	now := time.Now().UTC()

	err := s.store.CreateSession(ctx, store.Session{
		TokenHash: hashToken(token),
		ExpiresAt: now.Add(SessionTTL),
		CreatedAt: now,
	})
	if err != nil {
		return err
	}

	http.SetCookie(w, &http.Cookie{
		Name:     SessionCookieName,
		Value:    token,
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   isHTTPS(r),
		MaxAge:   int(SessionTTL.Seconds()),
	})
	return nil
}

func (s *Service) isRequestAuthenticated(ctx context.Context, r *http.Request) bool {
	cookie, err := r.Cookie(SessionCookieName)
	if err != nil || strings.TrimSpace(cookie.Value) == "" {
		return false
	}

	sess, err := s.store.GetSession(ctx, hashToken(cookie.Value))
	if err != nil {
		return false
	}
	if time.Now().UTC().After(sess.ExpiresAt) {
		_ = s.store.DeleteSession(ctx, sess.TokenHash)
		return false
	}
	return true
}

func clearSessionCookie(w http.ResponseWriter, r *http.Request) {
	http.SetCookie(w, &http.Cookie{
		Name:     SessionCookieName,
		Value:    "",
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   isHTTPS(r),
		MaxAge:   -1,
	})
}

func hashToken(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}

func isPublicAPIPath(p string) bool {
	switch p {
	case "/api/health", "/api/auth/status", "/api/auth/login":
		return true
	default:
		return false
	}
}

func isStateChangingMethod(m string) bool {
	switch m {
	case http.MethodPost, http.MethodPut, http.MethodPatch, http.MethodDelete:
		return true
	default:
		return false
	}
}

func checkCSRF(r *http.Request) bool {
	if r.Header.Get("X-RedBerry-Request") == "1" {
		return true
	}
	if origin := r.Header.Get("Origin"); origin != "" {
		if u, err := url.Parse(origin); err == nil && strings.EqualFold(u.Host, r.Host) {
			return true
		}
		return false
	}
	if referer := r.Header.Get("Referer"); referer != "" {
		if u, err := url.Parse(referer); err == nil && strings.EqualFold(u.Host, r.Host) {
			return true
		}
		return false
	}
	return false
}

func isHTTPS(r *http.Request) bool {
	return r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https")
}

func writeAuthError(w http.ResponseWriter, status int, msg string) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(map[string]string{"error": msg})
}
