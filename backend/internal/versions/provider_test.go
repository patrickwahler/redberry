package versions

import (
	"context"
	"crypto/sha1"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"sync/atomic"
	"testing"
	"time"
)

func TestMojangVanillaListResolveAndCache(t *testing.T) {
	ctx := context.Background()
	jarBytes := []byte("fake-vanilla-server-jar-payload")
	sum := sha1.Sum(jarBytes)
	jarSHA1 := hex.EncodeToString(sum[:])

	var manifestHits atomic.Int32
	var srv *httptest.Server
	srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/mc/game/version_manifest_v2.json":
			manifestHits.Add(1)
			fmt.Fprintf(w, `{
				"latest": {"release": "1.21.4", "snapshot": "25w05a"},
				"versions": [
					{"id": "25w05a", "type": "snapshot", "url": "%s/v/25w05a.json", "releaseTime": "2025-02-01T12:00:00Z"},
					{"id": "1.21.4", "type": "release", "url": "%s/v/1.21.4.json", "releaseTime": "2024-12-03T12:00:00Z"},
					{"id": "1.21.3", "type": "release", "url": "%s/v/1.21.3.json", "releaseTime": "2024-10-23T12:00:00Z"}
				]
			}`, srv.URL, srv.URL, srv.URL)
		case "/v/1.21.4.json":
			fmt.Fprintf(w, `{
				"id": "1.21.4",
				"downloads": {
					"server": {
						"sha1": "%s",
						"size": %d,
						"url": "%s/dl/server-1.21.4.jar"
					}
				}
			}`, jarSHA1, len(jarBytes), srv.URL)
		case "/dl/server-1.21.4.jar":
			_, _ = w.Write(jarBytes)
		default:
			http.NotFound(w, r)
		}
	}))
	defer srv.Close()

	p := NewProvider(Options{
		MojangBaseURL: srv.URL,
		CacheTTL:      15 * time.Minute,
	})

	// Without snapshots
	list, err := p.ListVersions(ctx, EngineVanilla, false)
	if err != nil {
		t.Fatalf("ListVersions(vanilla, false) error: %v", err)
	}
	if list.Latest != "1.21.4" || len(list.Versions) != 2 {
		t.Fatalf("unexpected vanilla list: latest=%q len=%d", list.Latest, len(list.Versions))
	}
	if !list.Versions[0].Latest || list.Versions[0].ID != "1.21.4" {
		t.Fatalf("expected first release to be latest 1.21.4, got %+v", list.Versions[0])
	}

	// With snapshots (should hit cache, not upstream)
	listSnap, err := p.ListVersions(ctx, EngineVanilla, true)
	if err != nil {
		t.Fatalf("ListVersions(vanilla, true) error: %v", err)
	}
	if len(listSnap.Versions) != 3 {
		t.Fatalf("expected 3 versions with snapshots, got %d", len(listSnap.Versions))
	}
	if manifestHits.Load() != 1 {
		t.Fatalf("expected manifest to be cached (1 upstream hit), got %d", manifestHits.Load())
	}

	// Resolve download
	art, err := p.ResolveDownload(ctx, EngineVanilla, "1.21.4")
	if err != nil {
		t.Fatalf("ResolveDownload() error: %v", err)
	}
	if art.HashAlgo != "sha1" || art.Hash != jarSHA1 {
		t.Fatalf("unexpected artifact: %+v", art)
	}

	// Download and verify SHA1
	dest := filepath.Join(t.TempDir(), "server.jar")
	var lastDownloaded int64
	err = p.DownloadFile(ctx, art, dest, func(downloaded, total int64) {
		lastDownloaded = downloaded
	})
	if err != nil {
		t.Fatalf("DownloadFile() error: %v", err)
	}
	if lastDownloaded != int64(len(jarBytes)) {
		t.Fatalf("expected progress %d, got %d", len(jarBytes), lastDownloaded)
	}
	gotBytes, err := os.ReadFile(dest)
	if err != nil || string(gotBytes) != string(jarBytes) {
		t.Fatalf("downloaded content mismatch: %q, err=%v", string(gotBytes), err)
	}
}

func TestPaperMCListResolveAndHashMismatch(t *testing.T) {
	ctx := context.Background()
	jarBytes := []byte("fake-paper-server-jar-content")
	sum := sha256.Sum256(jarBytes)
	jarSHA256 := hex.EncodeToString(sum[:])

	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/v2/projects/paper":
			_, _ = w.Write([]byte(`{"project_id":"paper","versions":["1.20.4","1.21.1","1.21.4"]}`))
		case "/v2/projects/paper/versions/1.21.4/builds":
			fmt.Fprintf(w, `{
				"project_id": "paper",
				"version": "1.21.4",
				"builds": [
					{"build": 100, "channel": "default", "downloads": {"application": {"name": "paper-1.21.4-100.jar", "sha256": "oldhash"}}},
					{"build": 120, "channel": "default", "downloads": {"application": {"name": "paper-1.21.4-120.jar", "sha256": "%s"}}},
					{"build": 121, "channel": "experimental", "downloads": {"application": {"name": "paper-1.21.4-121.jar", "sha256": "exphash"}}}
				]
			}`, jarSHA256)
		case "/v2/projects/paper/versions/1.21.4/builds/120/downloads/paper-1.21.4-120.jar":
			_, _ = w.Write(jarBytes)
		default:
			http.NotFound(w, r)
		}
	}))
	defer srv.Close()

	p := NewProvider(Options{PaperBaseURL: srv.URL})

	list, err := p.ListVersions(ctx, EnginePaper, false)
	if err != nil {
		t.Fatalf("ListVersions(paper) error: %v", err)
	}
	if list.Latest != "1.21.4" || len(list.Versions) != 3 || list.Versions[0].ID != "1.21.4" || list.Versions[2].ID != "1.20.4" {
		t.Fatalf("expected newest-first paper versions, got %+v", list)
	}

	art, err := p.ResolveDownload(ctx, EnginePaper, "1.21.4")
	if err != nil {
		t.Fatalf("ResolveDownload(paper) error: %v", err)
	}
	if art.Build != 120 || art.HashAlgo != "sha256" || art.Hash != jarSHA256 {
		t.Fatalf("expected stable build 120, got %+v", art)
	}

	// Valid SHA256 download
	dest := filepath.Join(t.TempDir(), "paper.jar")
	if err := p.DownloadFile(ctx, art, dest, nil); err != nil {
		t.Fatalf("DownloadFile(paper) error: %v", err)
	}

	// Corrupted hash must fail and not leave destination file behind
	badArt := *art
	badArt.Hash = "0000000000000000000000000000000000000000000000000000000000000000"
	badDest := filepath.Join(t.TempDir(), "corrupt.jar")
	err = p.DownloadFile(ctx, &badArt, badDest, nil)
	if !errors.Is(err, ErrHashMismatch) {
		t.Fatalf("expected ErrHashMismatch, got %v", err)
	}
	if _, statErr := os.Stat(badDest); !os.IsNotExist(statErr) {
		t.Fatalf("expected corrupt destination file not to exist")
	}
}

func TestInvalidEngineAndVersion(t *testing.T) {
	ctx := context.Background()
	p := NewProvider()

	if _, err := p.ListVersions(ctx, "forge", false); !errors.Is(err, ErrInvalidEngine) {
		t.Fatalf("expected ErrInvalidEngine, got %v", err)
	}
	if _, err := p.ResolveDownload(ctx, EnginePaper, "../etc/passwd"); !errors.Is(err, ErrVersionNotFound) {
		t.Fatalf("expected ErrVersionNotFound for traversal version, got %v", err)
	}
}
