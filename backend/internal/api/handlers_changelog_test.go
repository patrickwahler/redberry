package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/patrickwahler/redberry/internal/config"
)

func withChangelogTestOverrides(t *testing.T, apiBase, repo string) {
	t.Helper()
	origBase := changelogAPIBase
	origRepo := changelogRepo
	changelogAPIBase = apiBase
	changelogRepo = repo
	t.Cleanup(func() {
		changelogAPIBase = origBase
		changelogRepo = origRepo
	})
}

func TestHandleGetChangelogSuccessAndDraftFiltering(t *testing.T) {
	var gotPath, gotQuery, gotAccept, gotUA string

	gh := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotPath = r.URL.Path
		gotQuery = r.URL.RawQuery
		gotAccept = r.Header.Get("Accept")
		gotUA = r.Header.Get("User-Agent")

		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`[
			{
				"tag_name": "v1.2.0",
				"name": "RedBerry 1.2.0",
				"published_at": "2026-05-01T12:00:00Z",
				"body": "  \n## Highlights\n- Added changelog view\n  ",
				"html_url": "https://github.com/testowner/redberry/releases/tag/v1.2.0",
				"draft": false,
				"prerelease": false
			},
			{
				"tag_name": "v1.3.0-draft",
				"name": "Internal Draft",
				"published_at": "2026-05-02T12:00:00Z",
				"body": "should not appear",
				"html_url": "https://github.com/testowner/redberry/releases/tag/v1.3.0-draft",
				"draft": true,
				"prerelease": false
			},
			{
				"tag_name": "v1.1.0-rc1",
				"name": "   ",
				"published_at": "2026-04-20T09:30:00Z",
				"body": "\tBug fixes\t",
				"html_url": "https://github.com/testowner/redberry/releases/tag/v1.1.0-rc1",
				"draft": false,
				"prerelease": true
			}
		]`))
	}))
	defer gh.Close()

	withChangelogTestOverrides(t, gh.URL, "testowner/redberry")

	srv := NewServer(Dependencies{})
	req := httptest.NewRequest(http.MethodGet, "/api/system/changelog", nil)
	rec := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("GET /api/system/changelog status = %d, want 200; body=%s", rec.Code, rec.Body.String())
	}

	if gotPath != "/repos/testowner/redberry/releases" {
		t.Errorf("upstream path = %q, want /repos/testowner/redberry/releases", gotPath)
	}
	if gotQuery != "per_page=25" {
		t.Errorf("upstream query = %q, want per_page=25", gotQuery)
	}
	if gotAccept != "application/vnd.github+json" {
		t.Errorf("upstream Accept = %q, want application/vnd.github+json", gotAccept)
	}
	wantUA := "RedBerry/" + config.Version
	if gotUA != wantUA {
		t.Errorf("upstream User-Agent = %q, want %q", gotUA, wantUA)
	}

	var resp ChangelogResponse
	if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
		t.Fatalf("decode response: %v", err)
	}

	if resp.CurrentVersion != config.Version {
		t.Errorf("current_version = %q, want %q", resp.CurrentVersion, config.Version)
	}
	if resp.RepoURL != "https://github.com/testowner/redberry" {
		t.Errorf("repo_url = %q, want https://github.com/testowner/redberry", resp.RepoURL)
	}
	if _, err := time.Parse(time.RFC3339, resp.CachedAt); err != nil {
		t.Errorf("cached_at = %q is not valid RFC3339: %v", resp.CachedAt, err)
	}

	if len(resp.Releases) != 2 {
		t.Fatalf("len(releases) = %d, want 2 (draft filtered out)", len(resp.Releases))
	}

	r0 := resp.Releases[0]
	if r0.Tag != "v1.2.0" || r0.Name != "RedBerry 1.2.0" || r0.Body != "## Highlights\n- Added changelog view" || r0.Prerelease {
		t.Errorf("unexpected release[0]: %+v", r0)
	}

	r1 := resp.Releases[1]
	if r1.Tag != "v1.1.0-rc1" || r1.Name != "v1.1.0-rc1" || r1.Body != "Bug fixes" || !r1.Prerelease {
		t.Errorf("unexpected release[1] (expected tag fallback & trimmed body): %+v", r1)
	}
}

func TestHandleGetChangelogEmptyReleasesNonNil(t *testing.T) {
	gh := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`[{"tag_name":"v0.1.0","draft":true}]`))
	}))
	defer gh.Close()

	withChangelogTestOverrides(t, gh.URL, "testowner/redberry")

	srv := NewServer(Dependencies{})
	req := httptest.NewRequest(http.MethodGet, "/api/system/changelog", nil)
	rec := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", rec.Code)
	}
	if !strings.Contains(rec.Body.String(), `"releases":[]`) {
		t.Errorf("expected non-nil empty releases array in JSON, got: %s", rec.Body.String())
	}
}

func TestHandleGetChangelogCachingAndRefresh(t *testing.T) {
	var hits atomic.Int32

	gh := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		n := hits.Add(1)
		w.Header().Set("Content-Type", "application/json")
		if n == 1 {
			_, _ = w.Write([]byte(`[{"tag_name":"v1.0.0","name":"v1.0.0","published_at":"2026-01-01T00:00:00Z","body":"First"}]`))
			return
		}
		_, _ = w.Write([]byte(`[{"tag_name":"v2.0.0","name":"v2.0.0","published_at":"2026-02-01T00:00:00Z","body":"Second"}]`))
	}))
	defer gh.Close()

	withChangelogTestOverrides(t, gh.URL, "testowner/redberry")
	srv := NewServer(Dependencies{})

	// 1. Cold fetch hits upstream.
	rec1 := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec1, httptest.NewRequest(http.MethodGet, "/api/system/changelog", nil))
	if rec1.Code != http.StatusOK {
		t.Fatalf("call 1 status = %d, want 200", rec1.Code)
	}
	if got := hits.Load(); got != 1 {
		t.Fatalf("upstream hits after call 1 = %d, want 1", got)
	}

	// 2. Second fetch hits cache (no upstream call).
	rec2 := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec2, httptest.NewRequest(http.MethodGet, "/api/system/changelog", nil))
	if rec2.Code != http.StatusOK {
		t.Fatalf("call 2 status = %d, want 200", rec2.Code)
	}
	if got := hits.Load(); got != 1 {
		t.Fatalf("upstream hits after call 2 = %d, want 1 (should use cache)", got)
	}

	var resp2 ChangelogResponse
	if err := json.NewDecoder(rec2.Body).Decode(&resp2); err != nil {
		t.Fatalf("decode call 2: %v", err)
	}
	if len(resp2.Releases) != 1 || resp2.Releases[0].Tag != "v1.0.0" {
		t.Errorf("call 2 releases = %+v, want v1.0.0", resp2.Releases)
	}

	// 3. ?refresh=true bypasses cache and fetches updated data.
	rec3 := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec3, httptest.NewRequest(http.MethodGet, "/api/system/changelog?refresh=true", nil))
	if rec3.Code != http.StatusOK {
		t.Fatalf("call 3 status = %d, want 200", rec3.Code)
	}
	if got := hits.Load(); got != 2 {
		t.Fatalf("upstream hits after refresh = %d, want 2", got)
	}

	var resp3 ChangelogResponse
	if err := json.NewDecoder(rec3.Body).Decode(&resp3); err != nil {
		t.Fatalf("decode call 3: %v", err)
	}
	if len(resp3.Releases) != 1 || resp3.Releases[0].Tag != "v2.0.0" {
		t.Errorf("call 3 releases = %+v, want v2.0.0", resp3.Releases)
	}
}

func TestHandleGetChangelogStaleFallbackOnUpstreamError(t *testing.T) {
	var failUpstream atomic.Bool

	gh := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if failUpstream.Load() {
			http.Error(w, "upstream failure", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`[{"tag_name":"v1.0.0","name":"Stable 1.0","published_at":"2026-01-01T00:00:00Z","body":"Cached body"}]`))
	}))
	defer gh.Close()

	withChangelogTestOverrides(t, gh.URL, "testowner/redberry")
	srv := NewServer(Dependencies{})

	// Prime the cache.
	rec1 := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec1, httptest.NewRequest(http.MethodGet, "/api/system/changelog", nil))
	if rec1.Code != http.StatusOK {
		t.Fatalf("prime call status = %d, want 200", rec1.Code)
	}

	// Simulate cache expiry and upstream 500 error.
	srv.changelog.mu.Lock()
	srv.changelog.cachedAt = time.Now().UTC().Add(-20 * time.Minute)
	srv.changelog.mu.Unlock()
	failUpstream.Store(true)

	rec2 := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec2, httptest.NewRequest(http.MethodGet, "/api/system/changelog", nil))
	if rec2.Code != http.StatusOK {
		t.Fatalf("stale fallback status = %d, want 200; body=%s", rec2.Code, rec2.Body.String())
	}

	var resp ChangelogResponse
	if err := json.NewDecoder(rec2.Body).Decode(&resp); err != nil {
		t.Fatalf("decode stale response: %v", err)
	}
	if len(resp.Releases) != 1 || resp.Releases[0].Tag != "v1.0.0" {
		t.Errorf("stale fallback releases = %+v, want v1.0.0", resp.Releases)
	}
}

func TestHandleGetChangelogUpstreamErrorWithoutCache(t *testing.T) {
	gh := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "boom", http.StatusInternalServerError)
	}))
	defer gh.Close()

	withChangelogTestOverrides(t, gh.URL, "testowner/redberry")
	srv := NewServer(Dependencies{})

	rec := httptest.NewRecorder()
	srv.Handler().ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/system/changelog", nil))
	if rec.Code != http.StatusBadGateway {
		t.Fatalf("status = %d, want 502; body=%s", rec.Code, rec.Body.String())
	}

	var body map[string]string
	if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
		t.Fatalf("decode error body: %v", err)
	}
	if body["error"] != "Could not fetch changelog from GitHub" {
		t.Errorf("error = %q, want %q", body["error"], "Could not fetch changelog from GitHub")
	}
}
