package api

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/patrickwahler/redberry/internal/config"
)

const (
	defaultChangelogRepo = "patrickwahler/redberry"
	changelogCacheTTL    = 15 * time.Minute
	changelogFetchTimeout = 8 * time.Second
	maxChangelogBodyBytes = 4 * 1024 * 1024 // 4 MiB safety cap
)

// Injectable package-level variables for clean unit testing with httptest.
var (
	changelogAPIBase = "https://api.github.com"
	changelogRepo    = ""
)

// ChangelogRelease represents a single published GitHub release.
type ChangelogRelease struct {
	Tag         string `json:"tag"`
	Name        string `json:"name"`
	PublishedAt string `json:"published_at"`
	Body        string `json:"body"`
	HTMLURL     string `json:"html_url"`
	Prerelease  bool   `json:"prerelease"`
}

// ChangelogResponse is the JSON payload returned by GET /api/system/changelog.
type ChangelogResponse struct {
	CurrentVersion string             `json:"current_version"`
	RepoURL        string             `json:"repo_url"`
	CachedAt       string             `json:"cached_at"`
	Releases       []ChangelogRelease `json:"releases"`
}

type githubReleaseDTO struct {
	TagName     string `json:"tag_name"`
	Name        string `json:"name"`
	PublishedAt string `json:"published_at"`
	Body        string `json:"body"`
	HTMLURL     string `json:"html_url"`
	Draft       bool   `json:"draft"`
	Prerelease  bool   `json:"prerelease"`
}

type changelogCache struct {
	mu       sync.RWMutex
	releases []ChangelogRelease
	cachedAt time.Time
	hasData  bool
}

func (c *changelogCache) getFresh(now time.Time, ttl time.Duration) ([]ChangelogRelease, time.Time, bool) {
	c.mu.RLock()
	defer c.mu.RUnlock()
	if !c.hasData || now.Sub(c.cachedAt) >= ttl {
		return nil, time.Time{}, false
	}
	out := make([]ChangelogRelease, len(c.releases))
	copy(out, c.releases)
	return out, c.cachedAt, true
}

func (c *changelogCache) getStale() ([]ChangelogRelease, time.Time, bool) {
	c.mu.RLock()
	defer c.mu.RUnlock()
	if !c.hasData {
		return nil, time.Time{}, false
	}
	out := make([]ChangelogRelease, len(c.releases))
	copy(out, c.releases)
	return out, c.cachedAt, true
}

func (c *changelogCache) set(releases []ChangelogRelease, at time.Time) {
	c.mu.Lock()
	defer c.mu.Unlock()
	copied := make([]ChangelogRelease, len(releases))
	copy(copied, releases)
	c.releases = copied
	c.cachedAt = at
	c.hasData = true
}

func resolveChangelogRepo() string {
	repo := strings.TrimSpace(changelogRepo)
	if repo == "" {
		repo = strings.TrimSpace(os.Getenv("REDBERRY_UPDATE_REPO"))
	}
	repo = strings.Trim(repo, "/")
	if repo == "" {
		return defaultChangelogRepo
	}
	return repo
}

func (s *Server) handleGetChangelog(w http.ResponseWriter, r *http.Request) {
	refresh := false
	if raw := strings.TrimSpace(r.URL.Query().Get("refresh")); raw != "" {
		if parsed, err := strconv.ParseBool(raw); err == nil {
			refresh = parsed
		}
	}

	repo := resolveChangelogRepo()
	repoURL := "https://github.com/" + repo

	if !refresh && s.changelog != nil {
		if releases, cachedAt, ok := s.changelog.getFresh(time.Now().UTC(), changelogCacheTTL); ok {
			writeJSON(w, http.StatusOK, ChangelogResponse{
				CurrentVersion: config.Version,
				RepoURL:        repoURL,
				CachedAt:       cachedAt.UTC().Format(time.RFC3339),
				Releases:       releases,
			})
			return
		}
	}

	releases, err := fetchGitHubReleases(r.Context(), changelogAPIBase, repo)
	if err != nil {
		s.logger.Warn("failed to fetch changelog from GitHub", "repo", repo, "error", err)
		if s.changelog != nil {
			if stale, cachedAt, ok := s.changelog.getStale(); ok {
				writeJSON(w, http.StatusOK, ChangelogResponse{
					CurrentVersion: config.Version,
					RepoURL:        repoURL,
					CachedAt:       cachedAt.UTC().Format(time.RFC3339),
					Releases:       stale,
				})
				return
			}
		}
		writeError(w, http.StatusBadGateway, "Could not fetch changelog from GitHub")
		return
	}

	now := time.Now().UTC()
	if s.changelog != nil {
		s.changelog.set(releases, now)
	}

	writeJSON(w, http.StatusOK, ChangelogResponse{
		CurrentVersion: config.Version,
		RepoURL:        repoURL,
		CachedAt:       now.Format(time.RFC3339),
		Releases:       releases,
	})
}

func fetchGitHubReleases(ctx context.Context, apiBase, repo string) ([]ChangelogRelease, error) {
	fetchCtx, cancel := context.WithTimeout(ctx, changelogFetchTimeout)
	defer cancel()

	endpoint := strings.TrimRight(apiBase, "/") + "/repos/" + repo + "/releases?per_page=25"
	req, err := http.NewRequestWithContext(fetchCtx, http.MethodGet, endpoint, nil)
	if err != nil {
		return nil, fmt.Errorf("create request: %w", err)
	}
	req.Header.Set("Accept", "application/vnd.github+json")
	req.Header.Set("User-Agent", "RedBerry/"+config.Version)

	client := &http.Client{Timeout: changelogFetchTimeout}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("request github releases: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode < http.StatusOK || resp.StatusCode >= http.StatusMultipleChoices {
		return nil, fmt.Errorf("github releases returned HTTP %d", resp.StatusCode)
	}

	var raw []githubReleaseDTO
	limited := io.LimitReader(resp.Body, maxChangelogBodyBytes)
	if err := json.NewDecoder(limited).Decode(&raw); err != nil {
		return nil, fmt.Errorf("decode github releases: %w", err)
	}

	releases := make([]ChangelogRelease, 0, len(raw))
	for _, item := range raw {
		if item.Draft {
			continue
		}
		name := strings.TrimSpace(item.Name)
		if name == "" {
			name = strings.TrimSpace(item.TagName)
		}
		releases = append(releases, ChangelogRelease{
			Tag:         strings.TrimSpace(item.TagName),
			Name:        name,
			PublishedAt: strings.TrimSpace(item.PublishedAt),
			Body:        strings.TrimSpace(item.Body),
			HTMLURL:     strings.TrimSpace(item.HTMLURL),
			Prerelease:  item.Prerelease,
		})
	}

	return releases, nil
}
