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

	var srv *httptest.Server
	srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/v3/projects/paper":
			_, _ = w.Write([]byte(`{"project":{"id":"paper","name":"Paper"},"versions":{"1.21":["1.21.4","1.21.1"],"1.20":["1.20.4"]}}`))
		case "/v3/projects/paper/versions/1.21.4/builds/latest":
			fmt.Fprintf(w, `{
				"id": 120,
				"channel": "STABLE",
				"downloads": {
					"server:default": {
						"name": "paper-1.21.4-120.jar",
						"checksums": {"sha256": "%s"},
						"size": %d,
						"url": "%s/objects/paper-1.21.4-120.jar"
					}
				}
			}`, jarSHA256, len(jarBytes), srv.URL)
		case "/objects/paper-1.21.4-120.jar":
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

func TestPurpurFabricAndFoliaProviders(t *testing.T) {
	ctx := context.Background()
	jarBytes := []byte("mock-server-jar")
	sum256 := sha256.Sum256(jarBytes)
	jarSHA256 := hex.EncodeToString(sum256[:])

	var srv *httptest.Server
	srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/v2/purpur":
			_, _ = w.Write([]byte(`{"project":"purpur","versions":["1.21.4","26.4"]}`))
		case "/v2/purpur/26.4/latest":
			_, _ = w.Write([]byte(`{"build":"2663","md5":"d41d8cd98f00b204e9800998ecf8427e"}`))
		case "/v2/versions/game":
			_, _ = w.Write([]byte(`[{"version":"26.4","stable":true},{"version":"26w01a","stable":false}]`))
		case "/v2/versions/loader":
			_, _ = w.Write([]byte(`[{"version":"0.20.1","stable":true}]`))
		case "/v2/versions/installer":
			_, _ = w.Write([]byte(`[{"version":"1.1.2","stable":true}]`))
		case "/v2/versions/loader/26.4/0.20.1/1.1.2/server/jar":
			_, _ = w.Write(jarBytes)
		case "/v3/projects/folia":
			_, _ = w.Write([]byte(`{"project":{"id":"folia","name":"Folia"},"versions":{"26.3":["26.3"]}}`))
		case "/v3/projects/folia/versions/26.3/builds/latest":
			fmt.Fprintf(w, `{"id":12,"channel":"ALPHA","downloads":{"server:default":{"name":"folia-26.3-12.jar","checksums":{"sha256":"%s"},"size":%d,"url":"%s/objects/folia.jar"}}}`, jarSHA256, len(jarBytes), srv.URL)
		case "/repos/Winds-Studio/Leaf/releases":
			fmt.Fprintf(w, `[{"tag_name":"ver-26.3","draft":false,"assets":[{"name":"leaf-26.3-39.jar","size":%d,"digest":"sha256:%s","browser_download_url":"%s/objects/leaf.jar"}]}]`, len(jarBytes), jarSHA256, srv.URL)
		default:
			http.NotFound(w, r)
		}
	}))
	defer srv.Close()

	p := NewProvider(Options{
		PaperBaseURL:  srv.URL,
		PurpurBaseURL: srv.URL,
		LeafBaseURL:   srv.URL,
		FabricBaseURL: srv.URL,
	})

	purpurList, err := p.ListVersions(ctx, EnginePurpur, false)
	if err != nil || purpurList.Latest != "26.4" {
		t.Fatalf("ListVersions(purpur) failed: list=%+v err=%v", purpurList, err)
	}
	purpurArt, err := p.ResolveDownload(ctx, EnginePurpur, "26.4")
	if err != nil || purpurArt.Build != 2663 || purpurArt.HashAlgo != "md5" {
		t.Fatalf("ResolveDownload(purpur) failed: art=%+v err=%v", purpurArt, err)
	}

	fabricList, err := p.ListVersions(ctx, EngineFabric, false)
	if err != nil || fabricList.Latest != "26.4" || len(fabricList.Versions) != 1 {
		t.Fatalf("ListVersions(fabric) failed: list=%+v err=%v", fabricList, err)
	}
	fabricArt, err := p.ResolveDownload(ctx, EngineFabric, "26.4")
	if err != nil || fabricArt.HashAlgo != "none" {
		t.Fatalf("ResolveDownload(fabric) failed: art=%+v err=%v", fabricArt, err)
	}
	if err := p.DownloadFile(ctx, fabricArt, filepath.Join(t.TempDir(), "fabric.jar"), nil); err != nil {
		t.Fatalf("DownloadFile(fabric) failed: %v", err)
	}

	foliaList, err := p.ListVersions(ctx, EngineFolia, false)
	if err != nil || foliaList.Latest != "26.3" {
		t.Fatalf("ListVersions(folia) failed: list=%+v err=%v", foliaList, err)
	}
	foliaArt, err := p.ResolveDownload(ctx, EngineFolia, "26.3")
	if err != nil || foliaArt.Build != 12 || foliaArt.HashAlgo != "sha256" {
		t.Fatalf("ResolveDownload(folia) failed: art=%+v err=%v", foliaArt, err)
	}
}
