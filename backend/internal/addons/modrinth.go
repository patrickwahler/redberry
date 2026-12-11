package addons

import (
	"context"
	"crypto/sha512"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strconv"
	"strings"
)

const (
	DefaultModrinthBaseURL = "https://api.modrinth.com"
	modrinthUserAgent      = "RedBerry/1.0 (https://github.com/patrickwahler/redberry)"
	maxModrinthJSONBytes   = 4 * 1024 * 1024 // 4 MiB
)

// SearchHit represents a single Modrinth search result returned to the RedBerry UI.
type SearchHit struct {
	ProjectID   string `json:"project_id"`
	Slug        string `json:"slug"`
	Title       string `json:"title"`
	Description string `json:"description"`
	Author      string `json:"author"`
	Downloads   int64  `json:"downloads"`
	IconURL     string `json:"icon_url"`
}

// SearchResponse is returned by GET /api/instances/{id}/addons/search.
type SearchResponse struct {
	Engine    string      `json:"engine"`
	MCVersion string      `json:"mc_version"`
	Kind      string      `json:"kind"`
	Hits      []SearchHit `json:"hits"`
}

type modrinthSearchAPIResponse struct {
	Hits []SearchHit `json:"hits"`
}

type modrinthVersion struct {
	ID            string               `json:"id"`
	ProjectID     string               `json:"project_id"`
	VersionNumber string               `json:"version_number"`
	VersionType   string               `json:"version_type"`
	Files         []modrinthFile       `json:"files"`
	Dependencies  []modrinthDependency `json:"dependencies"`
}

type modrinthFile struct {
	Hashes   map[string]string `json:"hashes"`
	URL      string            `json:"url"`
	Filename string            `json:"filename"`
	Primary  bool              `json:"primary"`
	Size     int64             `json:"size"`
}

type modrinthDependency struct {
	ProjectID      string `json:"project_id"`
	DependencyType string `json:"dependency_type"`
}

func (m *Manager) modrinthSearch(ctx context.Context, cap EngineCapability, mcVersion, query string, limit int) ([]SearchHit, error) {
	if limit <= 0 {
		limit = 12
	}
	if limit > 50 {
		limit = 50
	}

	facets := [][]string{
		{"versions:" + mcVersion},
		cap.ModrinthFacetCats,
	}
	facetsJSON, err := json.Marshal(facets)
	if err != nil {
		return nil, fmt.Errorf("encode modrinth facets: %w", err)
	}

	params := url.Values{}
	if q := strings.TrimSpace(query); q != "" {
		params.Set("query", q)
	}
	params.Set("limit", strconv.Itoa(limit))
	params.Set("facets", string(facetsJSON))

	endpoint := m.modrinthBaseURL + "/v2/search?" + params.Encode()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, endpoint, nil)
	if err != nil {
		return nil, fmt.Errorf("build modrinth search request: %w", err)
	}
	req.Header.Set("User-Agent", modrinthUserAgent)
	req.Header.Set("Accept", "application/json")

	resp, err := m.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("modrinth search request failed: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("modrinth search returned HTTP %d", resp.StatusCode)
	}

	var parsed modrinthSearchAPIResponse
	if err := json.NewDecoder(io.LimitReader(resp.Body, maxModrinthJSONBytes)).Decode(&parsed); err != nil {
		return nil, fmt.Errorf("decode modrinth search response: %w", err)
	}
	if parsed.Hits == nil {
		return []SearchHit{}, nil
	}
	return parsed.Hits, nil
}

func (m *Manager) modrinthCompatibleVersions(ctx context.Context, projectID string, cap EngineCapability, mcVersion string) ([]modrinthVersion, error) {
	loadersJSON, err := json.Marshal(cap.ModrinthLoaders)
	if err != nil {
		return nil, fmt.Errorf("encode loaders: %w", err)
	}
	gameVersionsJSON, err := json.Marshal([]string{mcVersion})
	if err != nil {
		return nil, fmt.Errorf("encode game_versions: %w", err)
	}

	params := url.Values{}
	params.Set("loaders", string(loadersJSON))
	params.Set("game_versions", string(gameVersionsJSON))

	endpoint := fmt.Sprintf("%s/v2/project/%s/version?%s", m.modrinthBaseURL, url.PathEscape(projectID), params.Encode())
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, endpoint, nil)
	if err != nil {
		return nil, fmt.Errorf("build modrinth versions request: %w", err)
	}
	req.Header.Set("User-Agent", modrinthUserAgent)
	req.Header.Set("Accept", "application/json")

	resp, err := m.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("modrinth versions request failed: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode == http.StatusNotFound {
		return nil, nil
	}
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("modrinth versions returned HTTP %d", resp.StatusCode)
	}

	var versions []modrinthVersion
	if err := json.NewDecoder(io.LimitReader(resp.Body, maxModrinthJSONBytes)).Decode(&versions); err != nil {
		return nil, fmt.Errorf("decode modrinth versions response: %w", err)
	}
	return versions, nil
}

// selectModrinthVersion picks the newest compatible release version (or newest compatible version overall)
// that includes a downloadable .jar file.
func selectModrinthVersion(versions []modrinthVersion) (*modrinthVersion, *modrinthFile) {
	var fallbackVer *modrinthVersion
	var fallbackFile *modrinthFile

	for i := range versions {
		v := &versions[i]
		f := pickPrimaryJarFile(v.Files)
		if f == nil {
			continue
		}
		if strings.EqualFold(v.VersionType, "release") {
			return v, f
		}
		if fallbackVer == nil {
			fallbackVer = v
			fallbackFile = f
		}
	}
	return fallbackVer, fallbackFile
}

func pickPrimaryJarFile(files []modrinthFile) *modrinthFile {
	var firstJar *modrinthFile
	for i := range files {
		f := &files[i]
		if !strings.HasSuffix(strings.ToLower(f.Filename), ".jar") {
			continue
		}
		if f.Primary {
			return f
		}
		if firstJar == nil {
			firstJar = f
		}
	}
	return firstJar
}

func extractRequiredDependencies(deps []modrinthDependency) []string {
	seen := make(map[string]struct{})
	out := make([]string, 0)
	for _, d := range deps {
		if !strings.EqualFold(d.DependencyType, "required") || d.ProjectID == "" {
			continue
		}
		if _, exists := seen[d.ProjectID]; exists {
			continue
		}
		seen[d.ProjectID] = struct{}{}
		out = append(out, d.ProjectID)
	}
	return out
}

// downloadAndVerifySHA512 downloads rawURL into dstPath while enforcing MaxUploadBytes and verifying SHA-512.
func (m *Manager) downloadAndVerifySHA512(ctx context.Context, rawURL, expectedSHA512, dstPath string) error {
	expected := strings.ToLower(strings.TrimSpace(expectedSHA512))
	if len(expected) != sha512.Size*2 {
		return fmt.Errorf("missing or invalid SHA-512 hash from Modrinth")
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, rawURL, nil)
	if err != nil {
		return fmt.Errorf("build download request: %w", err)
	}
	req.Header.Set("User-Agent", modrinthUserAgent)

	resp, err := m.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("download addon file: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("addon download returned HTTP %d", resp.StatusCode)
	}

	f, err := os.OpenFile(dstPath, os.O_WRONLY|os.O_TRUNC, 0o640)
	if err != nil {
		return fmt.Errorf("open temp addon file: %w", err)
	}

	hasher := sha512.New()
	limited := io.LimitReader(resp.Body, MaxUploadBytes+1)
	n, copyErr := io.Copy(io.MultiWriter(f, hasher), limited)
	syncErr := f.Sync()
	closeErr := f.Close()

	if copyErr != nil {
		return fmt.Errorf("write downloaded addon: %w", copyErr)
	}
	if n > MaxUploadBytes {
		return fmt.Errorf("downloaded addon exceeds maximum allowed size of %d MiB", MaxUploadBytes/(1024*1024))
	}
	if syncErr != nil {
		return fmt.Errorf("sync downloaded addon: %w", syncErr)
	}
	if closeErr != nil {
		return fmt.Errorf("close downloaded addon: %w", closeErr)
	}

	actual := hex.EncodeToString(hasher.Sum(nil))
	if actual != expected {
		return fmt.Errorf("SHA-512 checksum mismatch: expected %s, got %s", expected, actual)
	}
	return nil
}
