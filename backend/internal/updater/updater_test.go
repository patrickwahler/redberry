package updater

import (
	"archive/tar"
	"bytes"
	"compress/gzip"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

func buildTestTarGz(t *testing.T, binaryName string, content []byte) ([]byte, string) {
	t.Helper()
	var buf bytes.Buffer
	gzw := gzip.NewWriter(&buf)
	tw := tar.NewWriter(gzw)

	hdr := &tar.Header{
		Name: binaryName,
		Mode: 0o755,
		Size: int64(len(content)),
	}
	if err := tw.WriteHeader(hdr); err != nil {
		t.Fatalf("write tar header: %v", err)
	}
	if _, err := tw.Write(content); err != nil {
		t.Fatalf("write tar body: %v", err)
	}
	if err := tw.Close(); err != nil {
		t.Fatalf("close tar: %v", err)
	}
	if err := gzw.Close(); err != nil {
		t.Fatalf("close gzip: %v", err)
	}

	raw := buf.Bytes()
	sum := sha256.Sum256(raw)
	return raw, hex.EncodeToString(sum[:])
}

func TestCompareSemver(t *testing.T) {
	cases := []struct {
		a, b string
		want int
	}{
		{"0.1.0-dev", "0.1.0", -1},
		{"v0.1.0", "v0.2.0", -1},
		{"0.2.0", "v0.2.0", 0},
		{"v1.2.3", "v1.2.2", 1},
		{"1.10.0", "1.2.0", 1},
		{"v1.0.0-rc.1", "v1.0.0", -1},
		{"v1.0.0", "v1.0.0-rc.1", 1},
		{"v2.0.0", "v1.9.9", 1},
	}

	for _, tc := range cases {
		got := CompareSemver(tc.a, tc.b)
		if got != tc.want {
			t.Errorf("CompareSemver(%q, %q) = %d, want %d", tc.a, tc.b, got, tc.want)
		}
	}
}

func TestCheckForUpdateAndCache(t *testing.T) {
	var hits atomic.Int32
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/repos/patrickwahler/redberry/releases/latest" {
			http.NotFound(w, r)
			return
		}
		hits.Add(1)
		_ = json.NewEncoder(w).Encode(githubRelease{
			TagName:     "v1.2.0",
			Body:        "## What's New\n- Faster telemetry",
			PublishedAt: time.Date(2026, 6, 1, 12, 0, 0, 0, time.UTC),
			Assets: []githubAsset{
				{Name: DefaultAssetName, BrowserDownloadURL: "https://example.invalid/redberry-linux-arm64.tar.gz"},
				{Name: DefaultChecksumAsset, BrowserDownloadURL: "https://example.invalid/checksums.txt"},
			},
		})
	}))
	defer srv.Close()

	optDir := t.TempDir()
	u := New(Options{
		CurrentVersion: "v1.0.0",
		OptDir:         optDir,
		DataDir:        t.TempDir(),
		APIBaseURL:     srv.URL,
		CacheTTL:       15 * time.Minute,
		HTTPClient:     srv.Client(),
		GOOS:           "windows",
	})

	status1, err := u.CheckForUpdate(context.Background())
	if err != nil {
		t.Fatalf("CheckForUpdate: %v", err)
	}
	if !status1.UpdateAvailable {
		t.Fatalf("expected UpdateAvailable=true, got false")
	}
	if status1.LatestVersion != "v1.2.0" {
		t.Fatalf("expected LatestVersion=v1.2.0, got %q", status1.LatestVersion)
	}
	if status1.CanSelfUpdate {
		t.Fatalf("expected CanSelfUpdate=false on windows")
	}
	if status1.Reason == "" {
		t.Fatalf("expected clear reason when CanSelfUpdate=false")
	}

	// Second call should hit cache.
	if _, err := u.CheckForUpdate(context.Background()); err != nil {
		t.Fatalf("second CheckForUpdate: %v", err)
	}
	if hits.Load() != 1 {
		t.Fatalf("expected 1 API hit due to cache, got %d", hits.Load())
	}

	// Force refresh bypasses cache.
	if _, err := u.CheckForUpdateForce(context.Background()); err != nil {
		t.Fatalf("CheckForUpdateForce: %v", err)
	}
	if hits.Load() != 2 {
		t.Fatalf("expected 2 API hits after force refresh, got %d", hits.Load())
	}
}

func TestApplyUpdateSuccess(t *testing.T) {
	newBinaryBytes := []byte("#!/bin/sh\necho redberry-v1.1.0\n")
	archiveBytes, archiveSHA := buildTestTarGz(t, "redberry", newBinaryBytes)
	checksumContent := fmt.Sprintf("%s  %s\n", archiveSHA, DefaultAssetName)

	var srv *httptest.Server
	srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/repos/patrickwahler/redberry/releases/latest":
			_ = json.NewEncoder(w).Encode(githubRelease{
				TagName:     "v1.1.0",
				Body:        "Bugfixes",
				PublishedAt: time.Now().UTC(),
				Assets: []githubAsset{
					{Name: DefaultAssetName, BrowserDownloadURL: srv.URL + "/download/" + DefaultAssetName},
					{Name: DefaultChecksumAsset, BrowserDownloadURL: srv.URL + "/download/" + DefaultChecksumAsset},
				},
			})
		case "/download/" + DefaultAssetName:
			_, _ = w.Write(archiveBytes)
		case "/download/" + DefaultChecksumAsset:
			_, _ = w.Write([]byte(checksumContent))
		default:
			http.NotFound(w, r)
		}
	}))
	defer srv.Close()

	optDir := t.TempDir()
	dataDir := t.TempDir()

	// Seed existing binary, SQLite DB, and Minecraft instance world file.
	oldBinaryBytes := []byte("old-redberry-v1.0.0")
	if err := os.WriteFile(filepath.Join(optDir, "redberry"), oldBinaryBytes, 0o755); err != nil {
		t.Fatalf("seed binary: %v", err)
	}
	dbBytes := []byte("sqlite-db-content")
	if err := os.WriteFile(filepath.Join(dataDir, "redberry.db"), dbBytes, 0o640); err != nil {
		t.Fatalf("seed db: %v", err)
	}
	worldFile := filepath.Join(dataDir, "instances", "survival", "level.dat")
	if err := os.MkdirAll(filepath.Dir(worldFile), 0o750); err != nil {
		t.Fatalf("seed instances dir: %v", err)
	}
	if err := os.WriteFile(worldFile, []byte("world-data"), 0o640); err != nil {
		t.Fatalf("seed world: %v", err)
	}

	restarted := false
	u := New(Options{
		CurrentVersion: "v1.0.0",
		OptDir:         optDir,
		DataDir:        dataDir,
		APIBaseURL:     srv.URL,
		HTTPClient:     srv.Client(),
		GOOS:           "linux",
		OnRestart:      func() { restarted = true },
	})

	res, err := u.ApplyUpdate(context.Background())
	if err != nil {
		t.Fatalf("ApplyUpdate failed: %v", err)
	}
	if !restarted {
		t.Fatalf("expected OnRestart callback to be called")
	}
	if res.NewVersion != "v1.1.0" || res.PreviousVersion != "v1.0.0" {
		t.Fatalf("unexpected ApplyResult versions: %+v", res)
	}

	// Verify binary was atomically replaced and previous binary preserved.
	gotBin, err := os.ReadFile(filepath.Join(optDir, "redberry"))
	if err != nil {
		t.Fatalf("read replaced binary: %v", err)
	}
	if !bytes.Equal(gotBin, newBinaryBytes) {
		t.Fatalf("replaced binary mismatch: got %q", gotBin)
	}

	gotPrev, err := os.ReadFile(filepath.Join(optDir, "redberry.prev"))
	if err != nil {
		t.Fatalf("read prev binary: %v", err)
	}
	if !bytes.Equal(gotPrev, oldBinaryBytes) {
		t.Fatalf("prev binary mismatch: got %q", gotPrev)
	}

	// Verify .pending-update marker exists and is valid JSON.
	markerRaw, err := os.ReadFile(filepath.Join(optDir, ".pending-update"))
	if err != nil {
		t.Fatalf("read .pending-update: %v", err)
	}
	var marker PendingUpdateMarker
	if err := json.Unmarshal(markerRaw, &marker); err != nil {
		t.Fatalf("unmarshal marker: %v", err)
	}
	if marker.TargetVersion != "v1.1.0" || marker.PreviousVersion != "v1.0.0" {
		t.Fatalf("unexpected marker: %+v", marker)
	}

	// Verify DB backup was created.
	if res.DBBackupPath == "" {
		t.Fatalf("expected DBBackupPath to be populated")
	}
	bakBytes, err := os.ReadFile(res.DBBackupPath)
	if err != nil {
		t.Fatalf("read db backup: %v", err)
	}
	if !bytes.Equal(bakBytes, dbBytes) {
		t.Fatalf("db backup content mismatch")
	}

	// Verify instances/ world file was untouched.
	worldBytes, err := os.ReadFile(worldFile)
	if err != nil || string(worldBytes) != "world-data" {
		t.Fatalf("world data must never be modified: err=%v, data=%q", err, worldBytes)
	}

	// Verify staging directory was cleaned up.
	if _, err := os.Stat(filepath.Join(optDir, "staging")); !errors.Is(err, os.ErrNotExist) {
		t.Fatalf("expected staging dir to be cleaned up")
	}
}

func TestApplyUpdateChecksumMismatchRejected(t *testing.T) {
	archiveBytes, _ := buildTestTarGz(t, "redberry", []byte("tampered-binary"))
	wrongChecksum := strings.Repeat("a", 64) + "  " + DefaultAssetName + "\n"

	var srv *httptest.Server
	srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/repos/patrickwahler/redberry/releases/latest":
			_ = json.NewEncoder(w).Encode(githubRelease{
				TagName: "v2.0.0",
				Assets: []githubAsset{
					{Name: DefaultAssetName, BrowserDownloadURL: srv.URL + "/download/" + DefaultAssetName},
					{Name: DefaultChecksumAsset, BrowserDownloadURL: srv.URL + "/download/" + DefaultChecksumAsset},
				},
			})
		case "/download/" + DefaultAssetName:
			_, _ = w.Write(archiveBytes)
		case "/download/" + DefaultChecksumAsset:
			_, _ = w.Write([]byte(wrongChecksum))
		default:
			http.NotFound(w, r)
		}
	}))
	defer srv.Close()

	optDir := t.TempDir()
	oldBinary := []byte("original-binary")
	if err := os.WriteFile(filepath.Join(optDir, "redberry"), oldBinary, 0o755); err != nil {
		t.Fatalf("seed binary: %v", err)
	}

	restarted := false
	u := New(Options{
		CurrentVersion: "v1.0.0",
		OptDir:         optDir,
		DataDir:        t.TempDir(),
		APIBaseURL:     srv.URL,
		HTTPClient:     srv.Client(),
		GOOS:           "linux",
		OnRestart:      func() { restarted = true },
	})

	_, err := u.ApplyUpdate(context.Background())
	if !errors.Is(err, ErrChecksumMismatch) {
		t.Fatalf("expected ErrChecksumMismatch, got %v", err)
	}
	if restarted {
		t.Fatalf("OnRestart must not be called on checksum mismatch")
	}

	// Original binary must remain intact and no .pending-update marker created.
	gotBin, _ := os.ReadFile(filepath.Join(optDir, "redberry"))
	if !bytes.Equal(gotBin, oldBinary) {
		t.Fatalf("original binary was unexpectedly modified")
	}
	if _, err := os.Stat(filepath.Join(optDir, ".pending-update")); !errors.Is(err, os.ErrNotExist) {
		t.Fatalf(".pending-update must not exist after failed checksum")
	}
}

func TestApplyUpdateUnsupportedOS(t *testing.T) {
	u := New(Options{
		CurrentVersion: "v1.0.0",
		OptDir:         t.TempDir(),
		DataDir:        t.TempDir(),
		GOOS:           "windows",
	})

	_, err := u.ApplyUpdate(context.Background())
	if !errors.Is(err, ErrSelfUpdateUnsupported) {
		t.Fatalf("expected ErrSelfUpdateUnsupported, got %v", err)
	}
}
