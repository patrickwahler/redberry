package api

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/patrickwahler/redberry/internal/auth"
	"github.com/patrickwahler/redberry/internal/backups"
	"github.com/patrickwahler/redberry/internal/config"
	"github.com/patrickwahler/redberry/internal/instances"
	"github.com/patrickwahler/redberry/internal/ramguard"
	"github.com/patrickwahler/redberry/internal/store"
	"github.com/patrickwahler/redberry/internal/telemetry"
	"github.com/patrickwahler/redberry/internal/versions"
)

type fixedMemProvider struct {
	totalMB     uint64
	availableMB uint64
}

func (f fixedMemProvider) MemorySnapshot(context.Context) (uint64, uint64, error) {
	return f.totalMB, f.availableMB, nil
}

func TestAPIIntegration(t *testing.T) {
	tmp := t.TempDir()
	cfg := &config.Config{
		Addr:    ":0",
		DataDir: tmp,
		OptDir:  "/opt/redberry",
	}
	if err := cfg.EnsureDirs(); err != nil {
		t.Fatalf("EnsureDirs: %v", err)
	}

	st, err := store.Open(cfg.DBPath())
	if err != nil {
		t.Fatalf("store.Open: %v", err)
	}
	defer st.Close()

	// Mock PaperMC upstream for offline JAR download
	jarBytes := []byte("mock-paper-jar-bytes")
	sum := sha256.Sum256(jarBytes)
	jarHash := hex.EncodeToString(sum[:])

	var paperMock *httptest.Server
	paperMock = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/v3/projects/paper":
			_, _ = w.Write([]byte(`{"project":{"id":"paper","name":"Paper"},"versions":{"1.21":["1.21.4"]}}`))
		case "/v3/projects/paper/versions/1.21.4/builds/latest":
			fmt.Fprintf(w, `{"id":50,"channel":"STABLE","downloads":{"server:default":{"name":"paper-1.21.4-50.jar","checksums":{"sha256":"%s"},"size":%d,"url":"%s/objects/paper-1.21.4-50.jar"}}}`, jarHash, len(jarBytes), paperMock.URL)
		case "/objects/paper-1.21.4-50.jar":
			_, _ = w.Write(jarBytes)
		default:
			http.NotFound(w, r)
		}
	}))
	defer paperMock.Close()

	collector := telemetry.NewCollector(cfg.DataDir)
	// Constrained Pi RAM (1024 MB total, 800 MB available) so a 1024 MB instance triggers RAM Guard 409.
	guard := ramguard.New(fixedMemProvider{totalMB: 1024, availableMB: 800}, st.GetSystemRAMBufferMB)
	verProv := versions.NewProvider(versions.Options{PaperBaseURL: paperMock.URL})
	authSvc := auth.NewService(st)
	instMgr := instances.NewManager(cfg.InstancesDir(), st, guard, verProv, nil)
	bakMgr := backups.NewManager(st, instMgr, backups.NewLocalTarget(cfg.BackupsDir()))

	srv := NewServer(Dependencies{
		Config:    cfg,
		Store:     st,
		Telemetry: collector,
		RAMGuard:  guard,
		Versions:  verProv,
		Auth:      authSvc,
		Instances: instMgr,
		Backups:   bakMgr,
	})
	ts := httptest.NewServer(srv.Handler())
	defer ts.Close()

	// 1. Health & Security Headers
	resp, err := http.Get(ts.URL + "/api/health")
	if err != nil {
		t.Fatalf("GET /api/health: %v", err)
	}
	resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("expected 200, got %d", resp.StatusCode)
	}
	csp := resp.Header.Get("Content-Security-Policy")
	if csp == "" || strings.Contains(csp, "unsafe-inline") {
		t.Fatalf("unexpected CSP header: %q", csp)
	}
	if resp.Header.Get("X-Frame-Options") != "DENY" {
		t.Fatalf("expected X-Frame-Options: DENY")
	}

	// 2. Properties schema
	resp, err = http.Get(ts.URL + "/api/minecraft/properties-schema")
	if err != nil || resp.StatusCode != http.StatusOK {
		t.Fatalf("GET properties-schema failed: status=%d err=%v", resp.StatusCode, err)
	}
	var schema []map[string]any
	_ = json.NewDecoder(resp.Body).Decode(&schema)
	resp.Body.Close()
	if len(schema) < 30 {
		t.Fatalf("expected full properties schema catalog, got %d items", len(schema))
	}

	doCSRF := func(method, url, body string) (*http.Response, error) {
		var rdr *strings.Reader
		if body != "" {
			rdr = strings.NewReader(body)
		} else {
			rdr = strings.NewReader("")
		}
		req, err := http.NewRequest(method, url, rdr)
		if err != nil {
			return nil, err
		}
		if body != "" {
			req.Header.Set("Content-Type", "application/json")
		}
		req.Header.Set("X-RedBerry-Request", "1")
		return http.DefaultClient.Do(req)
	}

	// 3. Create instance (triggers async mock Paper download)
	createBody := `{"id":"pi-smp","name":"Pi SMP","engine":"paper","mc_version":"1.21.4","port":25565,"ram_mb":1024,"eula_accepted":true}`
	resp, err = doCSRF(http.MethodPost, ts.URL+"/api/instances", createBody)
	if err != nil {
		t.Fatalf("POST /api/instances: %v", err)
	}
	resp.Body.Close()
	if resp.StatusCode != http.StatusCreated {
		t.Fatalf("expected 201 Created, got %d", resp.StatusCode)
	}

	// Wait for async mock JAR download to complete (status -> stopped)
	deadline := time.Now().Add(5 * time.Second)
	for time.Now().Before(deadline) {
		r, err := http.Get(ts.URL + "/api/instances/pi-smp")
		if err == nil {
			var view instances.InstanceView
			_ = json.NewDecoder(r.Body).Decode(&view)
			r.Body.Close()
			if view.Runtime.Status == instances.StatusStopped {
				break
			}
		}
		time.Sleep(25 * time.Millisecond)
	}

	// 4. Update & Read server.properties
	resp, err = doCSRF(http.MethodPut, ts.URL+"/api/instances/pi-smp/properties", `{"motd":"Hallo Raspberry Pi","view-distance":"8"}`)
	if err != nil || resp.StatusCode != http.StatusOK {
		t.Fatalf("PUT properties failed: status=%d err=%v", resp.StatusCode, err)
	}
	var props map[string]string
	_ = json.NewDecoder(resp.Body).Decode(&props)
	resp.Body.Close()
	if props["motd"] != "Hallo Raspberry Pi" || props["view-distance"] != "8" {
		t.Fatalf("unexpected properties after update: %+v", props)
	}

	// 5. Update & Read whitelist.json
	resp, err = doCSRF(http.MethodPut, ts.URL+"/api/instances/pi-smp/lists/whitelist", `[{"uuid":"1234","name":"Alex"}]`)
	if err != nil || resp.StatusCode != http.StatusOK {
		t.Fatalf("PUT whitelist failed: status=%d err=%v", resp.StatusCode, err)
	}
	resp.Body.Close()

	// 6. Start should be blocked by RAM Guard with 409 + INSUFFICIENT_RAM
	resp, err = doCSRF(http.MethodPost, ts.URL+"/api/instances/pi-smp/start", "")
	if err != nil {
		t.Fatalf("POST start: %v", err)
	}
	var ramBody map[string]any
	_ = json.NewDecoder(resp.Body).Decode(&ramBody)
	resp.Body.Close()
	if resp.StatusCode != http.StatusConflict || ramBody["code"] != "INSUFFICIENT_RAM" {
		t.Fatalf("expected 409 INSUFFICIENT_RAM, got status=%d body=%+v", resp.StatusCode, ramBody)
	}

	// 7. Create, Restore, and Delete Backup
	resp, err = doCSRF(http.MethodPost, ts.URL+"/api/instances/pi-smp/backups", "")
	if err != nil || resp.StatusCode != http.StatusCreated {
		t.Fatalf("POST backup failed: status=%d err=%v", resp.StatusCode, err)
	}
	var bak store.Backup
	_ = json.NewDecoder(resp.Body).Decode(&bak)
	resp.Body.Close()

	resp, err = doCSRF(http.MethodPost, ts.URL+"/api/instances/pi-smp/backups/"+bak.ID+"/restore", "")
	if err != nil || resp.StatusCode != http.StatusOK {
		t.Fatalf("POST restore failed: status=%d err=%v", resp.StatusCode, err)
	}
	resp.Body.Close()

	resp, err = doCSRF(http.MethodDelete, ts.URL+"/api/instances/pi-smp/backups/"+bak.ID, "")
	if err != nil || resp.StatusCode != http.StatusOK {
		t.Fatalf("DELETE backup failed: status=%d err=%v", resp.StatusCode, err)
	}
	resp.Body.Close()

	// 8. Opt-in Auth setup -> unauthenticated 401 -> login -> disable
	setupResp, err := doCSRF(http.MethodPost, ts.URL+"/api/auth/setup", `{"username":"piadmin","password":"strongpassword123"}`)
	if err != nil || setupResp.StatusCode != http.StatusOK {
		t.Fatalf("POST /api/auth/setup failed: status=%d err=%v", setupResp.StatusCode, err)
	}
	setupResp.Body.Close()

	// Unauthenticated request now fails with 401
	unauthResp, err := http.Get(ts.URL + "/api/instances")
	if err != nil {
		t.Fatalf("GET /api/instances unauth: %v", err)
	}
	unauthResp.Body.Close()
	if unauthResp.StatusCode != http.StatusUnauthorized {
		t.Fatalf("expected 401 after enabling auth, got %d", unauthResp.StatusCode)
	}

	// Login with CSRF header
	loginReq, _ := http.NewRequest(http.MethodPost, ts.URL+"/api/auth/login", strings.NewReader(`{"username":"piadmin","password":"strongpassword123"}`))
	loginReq.Header.Set("Content-Type", "application/json")
	loginReq.Header.Set("X-RedBerry-Request", "1")
	loginResp, err := http.DefaultClient.Do(loginReq)
	if err != nil || loginResp.StatusCode != http.StatusOK {
		t.Fatalf("POST /api/auth/login failed: status=%d err=%v", loginResp.StatusCode, err)
	}
	sessionCookies := loginResp.Cookies()
	loginResp.Body.Close()

	// Authenticated request succeeds
	authedReq, _ := http.NewRequest(http.MethodGet, ts.URL+"/api/instances", nil)
	for _, c := range sessionCookies {
		authedReq.AddCookie(c)
	}
	authedResp, err := http.DefaultClient.Do(authedReq)
	if err != nil || authedResp.StatusCode != http.StatusOK {
		t.Fatalf("authenticated GET /api/instances failed: status=%d err=%v", authedResp.StatusCode, err)
	}
	authedResp.Body.Close()

	// Ensure DB path is inside temp dir
	if filepath.Dir(cfg.DBPath()) != tmp {
		t.Fatalf("unexpected db path %s", cfg.DBPath())
	}
}
