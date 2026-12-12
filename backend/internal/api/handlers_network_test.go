package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestValidateHostname(t *testing.T) {
	validCases := []struct {
		raw  string
		want string
	}{
		{raw: "redberry", want: "redberry"},
		{raw: "RedBerry-Kids", want: "redberry-kids"},
		{raw: "  redberry-kids.local  ", want: "redberry-kids"},
		{raw: "REDBERRY2.LOCAL", want: "redberry2"},
		{raw: "ab", want: "ab"},
		{raw: "a123456789012345678901234567890b", want: "a123456789012345678901234567890b"}, // 32 chars
	}

	for _, tc := range validCases {
		got, err := ValidateHostname(tc.raw)
		if err != nil {
			t.Errorf("ValidateHostname(%q) unexpected error: %v", tc.raw, err)
			continue
		}
		if got != tc.want {
			t.Errorf("ValidateHostname(%q) = %q, want %q", tc.raw, got, tc.want)
		}
	}

	invalidCases := []string{
		"",
		" ",
		"a",                                  // too short (1 char)
		".local",                             // empty after .local strip
		"a.local",                            // too short after .local strip
		strings.Repeat("a", 33),              // too long (33 chars)
		"-redberry",                          // leading hyphen
		"redberry-",                          // trailing hyphen
		"red berry",                          // space inside
		"red_berry",                          // underscore
		"red.berry",                          // dot inside
		"localhost",                          // reserved
		"LOCALHOST.local",                    // reserved after normalization
		"local",                              // reserved
		"broadcasthost",                      // reserved
		"ip6-localhost",                      // reserved
		"ip6-loopback",                       // reserved
		"redberry; rm -rf /",                 // command injection attempt
		"redberry$(whoami)",                  // command substitution attempt
		"redberry\nid",                       // newline injection
		"../etc/passwd",                      // path traversal chars
	}

	for _, raw := range invalidCases {
		if got, err := ValidateHostname(raw); err == nil {
			t.Errorf("ValidateHostname(%q) = %q, expected error", raw, got)
		}
	}
}

func withNetworkTestOverrides(t *testing.T, helperPath, dir string, hostFn func() (string, error)) {
	t.Helper()
	origHelper := hostnameHelperPath
	origDir := desiredHostnameDir
	origHostFn := osHostnameFunc
	origTimeout := hostnamePollTimeout
	origInterval := hostnamePollInterval

	hostnameHelperPath = helperPath
	desiredHostnameDir = dir
	if hostFn != nil {
		osHostnameFunc = hostFn
	}
	hostnamePollTimeout = 60 * time.Millisecond
	hostnamePollInterval = 10 * time.Millisecond

	t.Cleanup(func() {
		hostnameHelperPath = origHelper
		desiredHostnameDir = origDir
		osHostnameFunc = origHostFn
		hostnamePollTimeout = origTimeout
		hostnamePollInterval = origInterval
	})
}

func TestHandleGetNetwork(t *testing.T) {
	tmp := t.TempDir()
	helper := filepath.Join(tmp, "apply-hostname.sh")
	if err := os.WriteFile(helper, []byte("#!/bin/bash\n"), 0o755); err != nil {
		t.Fatalf("write fake helper: %v", err)
	}

	withNetworkTestOverrides(t, helper, tmp, func() (string, error) {
		return "redberry.local", nil
	})

	srv := NewServer(Dependencies{})
	req := httptest.NewRequest(http.MethodGet, "/api/system/network", nil)
	rec := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("GET /api/system/network status = %d, want 200; body=%s", rec.Code, rec.Body.String())
	}

	var resp networkInfoResponse
	if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
		t.Fatalf("decode response: %v", err)
	}

	if resp.Hostname != "redberry" {
		t.Errorf("hostname = %q, want %q", resp.Hostname, "redberry")
	}
	if resp.MDNSURL != "http://redberry.local" {
		t.Errorf("mdns_url = %q, want %q", resp.MDNSURL, "http://redberry.local")
	}
	if resp.IPAddresses == nil {
		t.Errorf("ip_addresses is nil, want non-nil slice")
	}
	if !resp.CanChangeHostname {
		t.Errorf("can_change_hostname = false, want true")
	}
}

func TestHandleUpdateHostnameUnsupported(t *testing.T) {
	tmp := t.TempDir()
	missingHelper := filepath.Join(tmp, "does-not-exist.sh")

	withNetworkTestOverrides(t, missingHelper, tmp, func() (string, error) {
		return "redberry", nil
	})

	srv := NewServer(Dependencies{})
	req := httptest.NewRequest(http.MethodPut, "/api/system/hostname", strings.NewReader(`{"hostname":"redberry-kids"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec, req)

	if rec.Code != http.StatusNotImplemented {
		t.Fatalf("PUT /api/system/hostname status = %d, want 501; body=%s", rec.Code, rec.Body.String())
	}

	var body map[string]string
	if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
		t.Fatalf("decode error body: %v", err)
	}
	if body["code"] != "HOSTNAME_CHANGE_UNSUPPORTED" {
		t.Errorf("code = %q, want HOSTNAME_CHANGE_UNSUPPORTED", body["code"])
	}
	if !strings.Contains(body["error"], "hostnamectl set-hostname") {
		t.Errorf("unexpected error message: %q", body["error"])
	}
}

func TestHandleUpdateHostnameInvalid(t *testing.T) {
	tmp := t.TempDir()
	helper := filepath.Join(tmp, "apply-hostname.sh")
	if err := os.WriteFile(helper, []byte("#!/bin/bash\n"), 0o755); err != nil {
		t.Fatalf("write fake helper: %v", err)
	}

	withNetworkTestOverrides(t, helper, tmp, func() (string, error) {
		return "redberry", nil
	})

	srv := NewServer(Dependencies{})
	req := httptest.NewRequest(http.MethodPut, "/api/system/hostname", strings.NewReader(`{"hostname":"bad; rm -rf /"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("PUT /api/system/hostname status = %d, want 400; body=%s", rec.Code, rec.Body.String())
	}

	var body map[string]string
	if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
		t.Fatalf("decode error body: %v", err)
	}
	if body["code"] != "INVALID_HOSTNAME" {
		t.Errorf("code = %q, want INVALID_HOSTNAME", body["code"])
	}
}

func TestHandleUpdateHostnameSupportedAtomicWrite(t *testing.T) {
	tmp := t.TempDir()
	helper := filepath.Join(tmp, "apply-hostname.sh")
	if err := os.WriteFile(helper, []byte("#!/bin/bash\n"), 0o755); err != nil {
		t.Fatalf("write fake helper: %v", err)
	}

	// Simulate systemd.path applying the hostname after the file is written.
	withNetworkTestOverrides(t, helper, tmp, func() (string, error) {
		data, err := os.ReadFile(filepath.Join(tmp, desiredHostnameFile))
		if err != nil {
			return "redberry", nil
		}
		return strings.TrimSpace(string(data)), nil
	})

	srv := NewServer(Dependencies{})
	req := httptest.NewRequest(http.MethodPut, "/api/system/hostname", strings.NewReader(`{"hostname":"RedBerry-Kids.local"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("PUT /api/system/hostname status = %d, want 200; body=%s", rec.Code, rec.Body.String())
	}

	var resp updateHostnameResponse
	if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
		t.Fatalf("decode response: %v", err)
	}
	if resp.Hostname != "redberry-kids" {
		t.Errorf("hostname = %q, want %q", resp.Hostname, "redberry-kids")
	}
	if resp.MDNSURL != "http://redberry-kids.local" {
		t.Errorf("mdns_url = %q, want %q", resp.MDNSURL, "http://redberry-kids.local")
	}
	if !resp.Applied {
		t.Errorf("applied = false, want true")
	}

	raw, err := os.ReadFile(filepath.Join(tmp, desiredHostnameFile))
	if err != nil {
		t.Fatalf("read desired-hostname: %v", err)
	}
	if string(raw) != "redberry-kids\n" {
		t.Errorf("desired-hostname contents = %q, want %q", string(raw), "redberry-kids\n")
	}
}
