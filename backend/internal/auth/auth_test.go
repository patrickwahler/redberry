package auth

import (
	"context"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"

	"github.com/patrickwahler/redberry/internal/store"
)

func TestArgon2idHashAndVerify(t *testing.T) {
	hash, err := HashPassword("super-secret-pi-pass")
	if err != nil {
		t.Fatalf("HashPassword() error: %v", err)
	}
	ok, err := VerifyPassword("super-secret-pi-pass", hash)
	if err != nil || !ok {
		t.Fatalf("expected valid password to verify, ok=%v err=%v", ok, err)
	}
	ok, err = VerifyPassword("wrong-password", hash)
	if err != nil || ok {
		t.Fatalf("expected wrong password to fail, ok=%v err=%v", ok, err)
	}
}

func TestOptInAuthMiddlewareAndSessions(t *testing.T) {
	ctx := context.Background()
	st, err := store.Open(filepath.Join(t.TempDir(), "auth.db"))
	if err != nil {
		t.Fatalf("store.Open: %v", err)
	}
	defer st.Close()

	svc := NewService(st)
	protected := svc.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))

	// 1a. Zero-friction mode (auth disabled): state-changing POST without CSRF header is blocked (403).
	req := httptest.NewRequest(http.MethodPost, "/api/instances", nil)
	rec := httptest.NewRecorder()
	protected.ServeHTTP(rec, req)
	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected 403 without CSRF header even when auth disabled, got %d", rec.Code)
	}

	// 1b. Zero-friction mode (auth disabled): POST with X-RedBerry-Request: 1 passes without cookie.
	req = httptest.NewRequest(http.MethodPost, "/api/instances", nil)
	req.Header.Set("X-RedBerry-Request", "1")
	rec = httptest.NewRecorder()
	protected.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 when auth disabled with CSRF header, got %d", rec.Code)
	}

	// 2. Enable auth via Setup -> returns session cookie.
	setupRec := httptest.NewRecorder()
	setupReq := httptest.NewRequest(http.MethodPost, "/api/auth/setup", nil)
	if err := svc.Setup(ctx, setupRec, setupReq, "admin", "raspberry123"); err != nil {
		t.Fatalf("Setup() error: %v", err)
	}
	cookies := setupRec.Result().Cookies()
	if len(cookies) == 0 || cookies[0].Name != SessionCookieName || !cookies[0].HttpOnly {
		t.Fatalf("expected HttpOnly session cookie, got %+v", cookies)
	}
	sessionCookie := cookies[0]

	// 3. Unauthenticated request to /api/instances -> 401.
	req = httptest.NewRequest(http.MethodGet, "/api/instances", nil)
	rec = httptest.NewRecorder()
	protected.ServeHTTP(rec, req)
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 when unauthenticated, got %d", rec.Code)
	}

	// 4. Public /api/health still returns 200 without auth.
	req = httptest.NewRequest(http.MethodGet, "/api/health", nil)
	rec = httptest.NewRecorder()
	protected.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 for /api/health, got %d", rec.Code)
	}

	// 5. Authenticated POST without CSRF header/Origin -> 403.
	req = httptest.NewRequest(http.MethodPost, "/api/instances", nil)
	req.AddCookie(sessionCookie)
	rec = httptest.NewRecorder()
	protected.ServeHTTP(rec, req)
	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected 403 without CSRF header, got %d", rec.Code)
	}

	// 6. Authenticated POST with X-RedBerry-Request: 1 -> 200.
	req = httptest.NewRequest(http.MethodPost, "/api/instances", nil)
	req.AddCookie(sessionCookie)
	req.Header.Set("X-RedBerry-Request", "1")
	rec = httptest.NewRecorder()
	protected.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 with session + CSRF header, got %d", rec.Code)
	}

	// 7. Disable with empty password must fail when auth is enabled.
	disableRec := httptest.NewRecorder()
	disableReq := httptest.NewRequest(http.MethodPost, "/api/auth/disable", nil)
	if err := svc.Disable(ctx, disableRec, disableReq, ""); err != ErrInvalidCredentials {
		t.Fatalf("expected ErrInvalidCredentials when disabling with empty password, got %v", err)
	}

	// 8. Logout revokes session -> subsequent GET returns 401.
	logoutRec := httptest.NewRecorder()
	logoutReq := httptest.NewRequest(http.MethodPost, "/api/auth/logout", nil)
	logoutReq.AddCookie(sessionCookie)
	if err := svc.Logout(ctx, logoutRec, logoutReq); err != nil {
		t.Fatalf("Logout() error: %v", err)
	}
	req = httptest.NewRequest(http.MethodGet, "/api/instances", nil)
	req.AddCookie(sessionCookie)
	rec = httptest.NewRecorder()
	protected.ServeHTTP(rec, req)
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 after logout, got %d", rec.Code)
	}
}
