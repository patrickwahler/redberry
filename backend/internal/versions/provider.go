package versions

import (
	"context"
	"crypto/md5"
	"crypto/sha1"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"hash"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	EngineVanilla = "vanilla"
	EnginePaper   = "paper"
	EnginePurpur  = "purpur"
	EngineLeaf    = "leaf"
	EngineFabric  = "fabric"
	EngineFolia   = "folia"

	DefaultMojangBaseURL = "https://piston-meta.mojang.com"
	DefaultPaperBaseURL  = "https://fill.papermc.io"
	DefaultPurpurBaseURL = "https://api.purpurmc.org"
	DefaultLeafBaseURL   = "https://api.github.com"
	DefaultFabricBaseURL = "https://meta.fabricmc.net"
	DefaultCacheTTL      = 15 * time.Minute
	DefaultUserAgent     = "RedBerry-MC-Daemon/1.0 (+https://github.com/patrickwahler/redberry)"

	maxMetadataBytes = 10 * 1024 * 1024 // 10 MiB safety cap for JSON metadata
)

// IsValidEngine reports whether engine is a supported Minecraft server type.
func IsValidEngine(engine string) bool {
	switch strings.ToLower(strings.TrimSpace(engine)) {
	case EngineVanilla, EnginePaper, EnginePurpur, EngineLeaf, EngineFabric, EngineFolia:
		return true
	default:
		return false
	}
}

var (
	// ErrInvalidEngine indicates an unsupported Minecraft server engine.
	ErrInvalidEngine = errors.New("invalid engine: must be 'vanilla', 'paper', 'purpur', 'leaf', 'fabric', or 'folia'")
	// ErrVersionNotFound indicates the requested Minecraft version does not exist.
	ErrVersionNotFound = errors.New("version not found")
	// ErrHashMismatch indicates the downloaded artifact failed integrity verification.
	ErrHashMismatch = errors.New("downloaded file hash mismatch")

	validVersionRe = regexp.MustCompile(`^[A-Za-z0-9._-]+$`)
)

// VersionInfo describes a single Minecraft version available for an engine.
type VersionInfo struct {
	ID          string     `json:"id"`
	Type        string     `json:"type"`
	ReleaseTime *time.Time `json:"release_time,omitempty"`
	Latest      bool       `json:"latest"`
}

// VersionList is returned by ListVersions.
type VersionList struct {
	Engine    string        `json:"engine"`
	Latest    string        `json:"latest"`
	Versions  []VersionInfo `json:"versions"`
	FetchedAt time.Time     `json:"fetched_at"`
}

// DownloadArtifact contains the verified download metadata for a server JAR.
type DownloadArtifact struct {
	Engine   string `json:"engine"`
	Version  string `json:"version"`
	Build    int    `json:"build,omitempty"`
	URL      string `json:"url"`
	Filename string `json:"filename"`
	HashAlgo string `json:"hash_algo"`
	Hash     string `json:"hash"`
	Size     int64  `json:"size,omitempty"`
}

// ProgressFunc is called periodically during DownloadFile with bytes written and total bytes (-1 if unknown).
type ProgressFunc func(downloaded int64, total int64)

// Options configures a Provider instance.
type Options struct {
	MojangBaseURL  string
	PaperBaseURL   string
	PurpurBaseURL  string
	LeafBaseURL    string
	FabricBaseURL  string
	CacheTTL       time.Duration
	HTTPClient     *http.Client
	DownloadClient *http.Client
	UserAgent      string
}

type cacheEntry[T any] struct {
	value     T
	expiresAt time.Time
}

// Provider fetches and caches version lists and server JAR download metadata
// from Mojang, PaperMC/Folia, Purpur, Leaf, and Fabric APIs.
type Provider struct {
	mojangBaseURL  string
	paperBaseURL   string
	purpurBaseURL  string
	leafBaseURL    string
	fabricBaseURL  string
	cacheTTL       time.Duration
	httpClient     *http.Client
	downloadClient *http.Client
	userAgent      string

	mu            sync.RWMutex
	mojangCache   *cacheEntry[*mojangManifest]
	fillCache     map[string]cacheEntry[*paperProject]
	purpurCache   *cacheEntry[*purpurProject]
	leafCache     *cacheEntry[*leafReleaseCache]
	fabricCache   *cacheEntry[*fabricMetaCache]
	artifactCache map[string]cacheEntry[*DownloadArtifact]
}

// NewProvider creates a Provider with sensible production defaults.
func NewProvider(opts ...Options) *Provider {
	var o Options
	if len(opts) > 0 {
		o = opts[0]
	}
	if o.MojangBaseURL == "" {
		o.MojangBaseURL = DefaultMojangBaseURL
	}
	if o.PaperBaseURL == "" {
		o.PaperBaseURL = DefaultPaperBaseURL
	}
	if o.PurpurBaseURL == "" {
		o.PurpurBaseURL = DefaultPurpurBaseURL
	}
	if o.LeafBaseURL == "" {
		o.LeafBaseURL = DefaultLeafBaseURL
	}
	if o.FabricBaseURL == "" {
		o.FabricBaseURL = DefaultFabricBaseURL
	}
	if o.CacheTTL <= 0 {
		o.CacheTTL = DefaultCacheTTL
	}
	if o.HTTPClient == nil {
		o.HTTPClient = &http.Client{Timeout: 15 * time.Second}
	}
	if o.DownloadClient == nil {
		o.DownloadClient = &http.Client{Timeout: 10 * time.Minute}
	}
	if o.UserAgent == "" {
		o.UserAgent = DefaultUserAgent
	}

	return &Provider{
		mojangBaseURL:  strings.TrimRight(o.MojangBaseURL, "/"),
		paperBaseURL:   strings.TrimRight(o.PaperBaseURL, "/"),
		purpurBaseURL:  strings.TrimRight(o.PurpurBaseURL, "/"),
		leafBaseURL:    strings.TrimRight(o.LeafBaseURL, "/"),
		fabricBaseURL:  strings.TrimRight(o.FabricBaseURL, "/"),
		cacheTTL:       o.CacheTTL,
		httpClient:     o.HTTPClient,
		downloadClient: o.DownloadClient,
		userAgent:      o.UserAgent,
		fillCache:      make(map[string]cacheEntry[*paperProject]),
		artifactCache:  make(map[string]cacheEntry[*DownloadArtifact]),
	}
}

// ListVersions returns available Minecraft versions for the given engine.
func (p *Provider) ListVersions(ctx context.Context, engine string, includeSnapshots bool) (*VersionList, error) {
	switch strings.ToLower(strings.TrimSpace(engine)) {
	case EngineVanilla:
		return p.listVanillaVersions(ctx, includeSnapshots)
	case EnginePaper:
		return p.listFillVersions(ctx, EnginePaper, includeSnapshots)
	case EngineFolia:
		return p.listFillVersions(ctx, EngineFolia, includeSnapshots)
	case EnginePurpur:
		return p.listPurpurVersions(ctx)
	case EngineLeaf:
		return p.listLeafVersions(ctx)
	case EngineFabric:
		return p.listFabricVersions(ctx, includeSnapshots)
	default:
		return nil, ErrInvalidEngine
	}
}

// ResolveDownload resolves the server JAR URL and expected cryptographic hash for an engine and version.
func (p *Provider) ResolveDownload(ctx context.Context, engine, version string) (*DownloadArtifact, error) {
	eng := strings.ToLower(strings.TrimSpace(engine))
	ver := strings.TrimSpace(version)
	if !validVersionRe.MatchString(ver) {
		return nil, fmt.Errorf("%w: invalid version format %q", ErrVersionNotFound, version)
	}

	cacheKey := eng + ":" + ver
	p.mu.RLock()
	if entry, ok := p.artifactCache[cacheKey]; ok && time.Now().Before(entry.expiresAt) {
		cp := *entry.value
		p.mu.RUnlock()
		return &cp, nil
	}
	p.mu.RUnlock()

	var (
		art *DownloadArtifact
		err error
	)
	switch eng {
	case EngineVanilla:
		art, err = p.resolveVanillaDownload(ctx, ver)
	case EnginePaper:
		art, err = p.resolveFillDownload(ctx, EnginePaper, ver)
	case EngineFolia:
		art, err = p.resolveFillDownload(ctx, EngineFolia, ver)
	case EnginePurpur:
		art, err = p.resolvePurpurDownload(ctx, ver)
	case EngineLeaf:
		art, err = p.resolveLeafDownload(ctx, ver)
	case EngineFabric:
		art, err = p.resolveFabricDownload(ctx, ver)
	default:
		return nil, ErrInvalidEngine
	}
	if err != nil {
		return nil, err
	}

	p.mu.Lock()
	p.artifactCache[cacheKey] = cacheEntry[*DownloadArtifact]{
		value:     art,
		expiresAt: time.Now().Add(p.cacheTTL),
	}
	p.mu.Unlock()

	cp := *art
	return &cp, nil
}

// DownloadFile streams the artifact to destPath, reporting progress via onProgress,
// and verifies the SHA1 or SHA256 digest before atomically committing the file.
func (p *Provider) DownloadFile(ctx context.Context, artifact *DownloadArtifact, destPath string, onProgress ProgressFunc) error {
	if artifact == nil || artifact.URL == "" {
		return fmt.Errorf("download artifact URL is required")
	}
	parsedURL, err := url.Parse(artifact.URL)
	if err != nil || (parsedURL.Scheme != "https" && parsedURL.Scheme != "http") {
		return fmt.Errorf("invalid download URL %q", artifact.URL)
	}

	var hasher hash.Hash
	expectedHash := strings.ToLower(strings.TrimSpace(artifact.Hash))
	switch strings.ToLower(strings.TrimSpace(artifact.HashAlgo)) {
	case "sha256":
		hasher = sha256.New()
	case "sha1":
		hasher = sha1.New()
	case "md5":
		hasher = md5.New()
	case "none", "":
		// Some upstream APIs (e.g. Fabric server launcher JAR endpoint) do not publish a digest.
	default:
		return fmt.Errorf("unsupported hash algorithm %q", artifact.HashAlgo)
	}
	if hasher != nil && expectedHash == "" {
		return fmt.Errorf("artifact hash is required for verification")
	}

	destDir := filepath.Dir(destPath)
	if err := os.MkdirAll(destDir, 0o750); err != nil {
		return fmt.Errorf("create destination directory: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, artifact.URL, nil)
	if err != nil {
		return fmt.Errorf("build download request: %w", err)
	}
	req.Header.Set("User-Agent", p.userAgent)

	resp, err := p.downloadClient.Do(req)
	if err != nil {
		return fmt.Errorf("download %s: %w", artifact.URL, err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("download %s: unexpected HTTP %d", artifact.URL, resp.StatusCode)
	}

	tmpFile, err := os.CreateTemp(destDir, ".redberry-dl-*.tmp")
	if err != nil {
		return fmt.Errorf("create temp file: %w", err)
	}
	tmpPath := tmpFile.Name()
	cleanup := true
	defer func() {
		_ = tmpFile.Close()
		if cleanup {
			_ = os.Remove(tmpPath)
		}
	}()

	total := resp.ContentLength
	if total <= 0 && artifact.Size > 0 {
		total = artifact.Size
	}

	var writer io.Writer = tmpFile
	if hasher != nil {
		writer = io.MultiWriter(tmpFile, hasher)
	}
	buf := make([]byte, 32*1024)
	var downloaded int64

	for {
		n, readErr := resp.Body.Read(buf)
		if n > 0 {
			if _, wErr := writer.Write(buf[:n]); wErr != nil {
				return fmt.Errorf("write download: %w", wErr)
			}
			downloaded += int64(n)
			if onProgress != nil {
				onProgress(downloaded, total)
			}
		}
		if readErr == io.EOF {
			break
		}
		if readErr != nil {
			return fmt.Errorf("read download stream: %w", readErr)
		}
	}

	if hasher != nil {
		actualHash := hex.EncodeToString(hasher.Sum(nil))
		if subtle.ConstantTimeCompare([]byte(actualHash), []byte(expectedHash)) != 1 {
			return fmt.Errorf("%w: expected %s (%s), got %s", ErrHashMismatch, expectedHash, artifact.HashAlgo, actualHash)
		}
	}

	if err := tmpFile.Sync(); err != nil {
		return fmt.Errorf("sync downloaded file: %w", err)
	}
	if err := tmpFile.Close(); err != nil {
		return fmt.Errorf("close downloaded file: %w", err)
	}
	if err := os.Chmod(tmpPath, 0o640); err != nil {
		return fmt.Errorf("chmod downloaded file: %w", err)
	}
	if err := os.Rename(tmpPath, destPath); err != nil {
		return fmt.Errorf("commit downloaded file: %w", err)
	}

	cleanup = false
	return nil
}

// --- Mojang Vanilla ---

type mojangManifest struct {
	Latest struct {
		Release  string `json:"release"`
		Snapshot string `json:"snapshot"`
	} `json:"latest"`
	Versions []mojangVersionEntry `json:"versions"`
	fetched  time.Time
}

type mojangVersionEntry struct {
	ID          string    `json:"id"`
	Type        string    `json:"type"`
	URL         string    `json:"url"`
	ReleaseTime time.Time `json:"releaseTime"`
}

type mojangVersionDetail struct {
	ID        string `json:"id"`
	Downloads struct {
		Server *struct {
			SHA1 string `json:"sha1"`
			Size int64  `json:"size"`
			URL  string `json:"url"`
		} `json:"server"`
	} `json:"downloads"`
}

func (p *Provider) getMojangManifest(ctx context.Context) (*mojangManifest, error) {
	p.mu.RLock()
	if p.mojangCache != nil && time.Now().Before(p.mojangCache.expiresAt) {
		val := p.mojangCache.value
		p.mu.RUnlock()
		return val, nil
	}
	p.mu.RUnlock()

	endpoint := p.mojangBaseURL + "/mc/game/version_manifest_v2.json"
	var manifest mojangManifest
	if err := p.fetchJSON(ctx, endpoint, &manifest); err != nil {
		return nil, fmt.Errorf("fetch mojang manifest: %w", err)
	}
	manifest.fetched = time.Now().UTC()

	p.mu.Lock()
	p.mojangCache = &cacheEntry[*mojangManifest]{
		value:     &manifest,
		expiresAt: time.Now().Add(p.cacheTTL),
	}
	p.mu.Unlock()

	return &manifest, nil
}

func (p *Provider) listVanillaVersions(ctx context.Context, includePreReleases bool) (*VersionList, error) {
	manifest, err := p.getMojangManifest(ctx)
	if err != nil {
		return nil, err
	}

	out := make([]VersionInfo, 0, len(manifest.Versions))
	for _, v := range manifest.Versions {
		isStable := v.Type == "release"
		isPreOrLegacy := v.Type == "snapshot" || v.Type == "old_beta" || v.Type == "old_alpha"
		if !isStable && !(includePreReleases && isPreOrLegacy) {
			continue
		}
		rt := v.ReleaseTime
		out = append(out, VersionInfo{
			ID:          v.ID,
			Type:        v.Type,
			ReleaseTime: &rt,
			Latest:      v.ID == manifest.Latest.Release,
		})
	}

	return &VersionList{
		Engine:    EngineVanilla,
		Latest:    manifest.Latest.Release,
		Versions:  out,
		FetchedAt: manifest.fetched,
	}, nil
}

func (p *Provider) resolveVanillaDownload(ctx context.Context, version string) (*DownloadArtifact, error) {
	manifest, err := p.getMojangManifest(ctx)
	if err != nil {
		return nil, err
	}

	var metaURL string
	for _, v := range manifest.Versions {
		if v.ID == version {
			metaURL = v.URL
			break
		}
	}
	if metaURL == "" {
		return nil, fmt.Errorf("%w: vanilla %q", ErrVersionNotFound, version)
	}

	var detail mojangVersionDetail
	if err := p.fetchJSON(ctx, metaURL, &detail); err != nil {
		return nil, fmt.Errorf("fetch vanilla version %q metadata: %w", version, err)
	}
	if detail.Downloads.Server == nil || detail.Downloads.Server.URL == "" {
		return nil, fmt.Errorf("vanilla version %q does not provide a server JAR", version)
	}

	return &DownloadArtifact{
		Engine:   EngineVanilla,
		Version:  version,
		URL:      detail.Downloads.Server.URL,
		Filename: fmt.Sprintf("minecraft_server.%s.jar", version),
		HashAlgo: "sha1",
		Hash:     detail.Downloads.Server.SHA1,
		Size:     detail.Downloads.Server.Size,
	}, nil
}

// --- PaperMC (Fill v3 API) ---

type paperProject struct {
	Project struct {
		ID   string `json:"id"`
		Name string `json:"name"`
	} `json:"project"`
	Versions map[string][]string `json:"versions"`
	fetched  time.Time
}

type paperFillBuild struct {
	ID        int    `json:"id"`
	Channel   string `json:"channel"`
	Downloads map[string]struct {
		Name      string `json:"name"`
		Checksums struct {
			SHA256 string `json:"sha256"`
		} `json:"checksums"`
		Size int64  `json:"size"`
		URL  string `json:"url"`
	} `json:"downloads"`
}

func (p *Provider) getFillProject(ctx context.Context, project string) (*paperProject, error) {
	p.mu.RLock()
	if entry, ok := p.fillCache[project]; ok && time.Now().Before(entry.expiresAt) {
		val := entry.value
		p.mu.RUnlock()
		return val, nil
	}
	p.mu.RUnlock()

	endpoint := fmt.Sprintf("%s/v3/projects/%s", p.paperBaseURL, url.PathEscape(project))
	var proj paperProject
	if err := p.fetchJSON(ctx, endpoint, &proj); err != nil {
		return nil, fmt.Errorf("fetch %s project: %w", project, err)
	}
	proj.fetched = time.Now().UTC()

	p.mu.Lock()
	p.fillCache[project] = cacheEntry[*paperProject]{
		value:     &proj,
		expiresAt: time.Now().Add(p.cacheTTL),
	}
	p.mu.Unlock()

	return &proj, nil
}

func (p *Provider) listFillVersions(ctx context.Context, project string, includePreReleases bool) (*VersionList, error) {
	proj, err := p.getFillProject(ctx, project)
	if err != nil {
		return nil, err
	}

	seen := make(map[string]struct{})
	all := make([]string, 0, 64)
	for _, group := range proj.Versions {
		for _, v := range group {
			if _, ok := seen[v]; ok {
				continue
			}
			seen[v] = struct{}{}
			all = append(all, v)
		}
	}

	sort.Slice(all, func(i, j int) bool {
		return compareMCVersionDesc(all[i], all[j])
	})

	var latest string
	for _, v := range all {
		if !strings.Contains(v, "-") {
			latest = v
			break
		}
	}
	if latest == "" && len(all) > 0 {
		latest = all[0]
	}

	out := make([]VersionInfo, 0, len(all))
	for _, v := range all {
		isPre := strings.Contains(v, "-")
		if isPre && !includePreReleases {
			continue
		}
		vType := "release"
		if isPre {
			vType = "prerelease"
		}
		out = append(out, VersionInfo{
			ID:     v,
			Type:   vType,
			Latest: v == latest,
		})
	}

	return &VersionList{
		Engine:    project,
		Latest:    latest,
		Versions:  out,
		FetchedAt: proj.fetched,
	}, nil
}

func compareMCVersionDesc(a, b string) bool {
	aBase, aPre, aHasPre := strings.Cut(a, "-")
	bBase, bPre, bHasPre := strings.Cut(b, "-")
	aParts := strings.Split(aBase, ".")
	bParts := strings.Split(bBase, ".")
	maxLen := len(aParts)
	if len(bParts) > maxLen {
		maxLen = len(bParts)
	}
	for i := 0; i < maxLen; i++ {
		var an, bn int
		if i < len(aParts) {
			an, _ = strconv.Atoi(aParts[i])
		}
		if i < len(bParts) {
			bn, _ = strconv.Atoi(bParts[i])
		}
		if an != bn {
			return an > bn
		}
	}
	if aHasPre != bHasPre {
		return !aHasPre // stable release sorts before pre-release/rc
	}
	return aPre > bPre
}

func (p *Provider) resolveFillDownload(ctx context.Context, project, version string) (*DownloadArtifact, error) {
	endpoint := fmt.Sprintf("%s/v3/projects/%s/versions/%s/builds/latest", p.paperBaseURL, url.PathEscape(project), url.PathEscape(version))
	var build paperFillBuild
	if err := p.fetchJSON(ctx, endpoint, &build); err != nil {
		if errors.Is(err, ErrVersionNotFound) {
			return nil, fmt.Errorf("%w: %s %q", ErrVersionNotFound, project, version)
		}
		return nil, fmt.Errorf("fetch %s latest build for %q: %w", project, version, err)
	}

	dl, ok := build.Downloads["server:default"]
	if !ok || dl.URL == "" || dl.Name == "" {
		return nil, fmt.Errorf("%w: no downloadable server JAR for %s %q", ErrVersionNotFound, project, version)
	}

	return &DownloadArtifact{
		Engine:   project,
		Version:  version,
		Build:    build.ID,
		URL:      dl.URL,
		Filename: dl.Name,
		HashAlgo: "sha256",
		Hash:     dl.Checksums.SHA256,
		Size:     dl.Size,
	}, nil
}

// --- Purpur ---

type purpurProject struct {
	Project  string   `json:"project"`
	Versions []string `json:"versions"`
	fetched  time.Time
}

type purpurBuildDetail struct {
	Build string `json:"build"`
	MD5   string `json:"md5"`
}

func (p *Provider) getPurpurProject(ctx context.Context) (*purpurProject, error) {
	p.mu.RLock()
	if p.purpurCache != nil && time.Now().Before(p.purpurCache.expiresAt) {
		val := p.purpurCache.value
		p.mu.RUnlock()
		return val, nil
	}
	p.mu.RUnlock()

	endpoint := p.purpurBaseURL + "/v2/purpur"
	var proj purpurProject
	if err := p.fetchJSON(ctx, endpoint, &proj); err != nil {
		return nil, fmt.Errorf("fetch purpur project: %w", err)
	}
	proj.fetched = time.Now().UTC()

	p.mu.Lock()
	p.purpurCache = &cacheEntry[*purpurProject]{
		value:     &proj,
		expiresAt: time.Now().Add(p.cacheTTL),
	}
	p.mu.Unlock()

	return &proj, nil
}

func (p *Provider) listPurpurVersions(ctx context.Context) (*VersionList, error) {
	proj, err := p.getPurpurProject(ctx)
	if err != nil {
		return nil, err
	}

	all := append([]string(nil), proj.Versions...)
	sort.Slice(all, func(i, j int) bool {
		return compareMCVersionDesc(all[i], all[j])
	})

	var latest string
	if len(all) > 0 {
		latest = all[0]
	}

	out := make([]VersionInfo, 0, len(all))
	for _, v := range all {
		out = append(out, VersionInfo{
			ID:     v,
			Type:   "release",
			Latest: v == latest,
		})
	}
	return &VersionList{
		Engine:    EnginePurpur,
		Latest:    latest,
		Versions:  out,
		FetchedAt: proj.fetched,
	}, nil
}

func (p *Provider) resolvePurpurDownload(ctx context.Context, version string) (*DownloadArtifact, error) {
	endpoint := fmt.Sprintf("%s/v2/purpur/%s/latest", p.purpurBaseURL, url.PathEscape(version))
	var detail purpurBuildDetail
	if err := p.fetchJSON(ctx, endpoint, &detail); err != nil {
		if errors.Is(err, ErrVersionNotFound) {
			return nil, fmt.Errorf("%w: purpur %q", ErrVersionNotFound, version)
		}
		return nil, fmt.Errorf("fetch purpur build for %q: %w", version, err)
	}
	if detail.Build == "" {
		return nil, fmt.Errorf("%w: no downloadable builds for purpur %q", ErrVersionNotFound, version)
	}

	buildNum, _ := strconv.Atoi(detail.Build)
	dlURL := fmt.Sprintf("%s/v2/purpur/%s/%s/download", p.purpurBaseURL, url.PathEscape(version), url.PathEscape(detail.Build))
	return &DownloadArtifact{
		Engine:   EnginePurpur,
		Version:  version,
		Build:    buildNum,
		URL:      dlURL,
		Filename: fmt.Sprintf("purpur-%s-%s.jar", version, detail.Build),
		HashAlgo: "md5",
		Hash:     detail.MD5,
	}, nil
}

// --- Fabric ---

type fabricGameVersion struct {
	Version string `json:"version"`
	Stable  bool   `json:"stable"`
}

type fabricToolVersion struct {
	Version string `json:"version"`
	Stable  bool   `json:"stable"`
}

type fabricMetaCache struct {
	games     []fabricGameVersion
	loader    string
	installer string
	fetched   time.Time
}

func (p *Provider) getFabricMeta(ctx context.Context) (*fabricMetaCache, error) {
	p.mu.RLock()
	if p.fabricCache != nil && time.Now().Before(p.fabricCache.expiresAt) {
		val := p.fabricCache.value
		p.mu.RUnlock()
		return val, nil
	}
	p.mu.RUnlock()

	var games []fabricGameVersion
	if err := p.fetchJSON(ctx, p.fabricBaseURL+"/v2/versions/game", &games); err != nil {
		return nil, fmt.Errorf("fetch fabric game versions: %w", err)
	}
	var loaders []fabricToolVersion
	if err := p.fetchJSON(ctx, p.fabricBaseURL+"/v2/versions/loader", &loaders); err != nil {
		return nil, fmt.Errorf("fetch fabric loaders: %w", err)
	}
	var installers []fabricToolVersion
	if err := p.fetchJSON(ctx, p.fabricBaseURL+"/v2/versions/installer", &installers); err != nil {
		return nil, fmt.Errorf("fetch fabric installers: %w", err)
	}

	pickStable := func(list []fabricToolVersion) string {
		for _, item := range list {
			if item.Stable {
				return item.Version
			}
		}
		if len(list) > 0 {
			return list[0].Version
		}
		return ""
	}

	meta := &fabricMetaCache{
		games:     games,
		loader:    pickStable(loaders),
		installer: pickStable(installers),
		fetched:   time.Now().UTC(),
	}

	p.mu.Lock()
	p.fabricCache = &cacheEntry[*fabricMetaCache]{
		value:     meta,
		expiresAt: time.Now().Add(p.cacheTTL),
	}
	p.mu.Unlock()

	return meta, nil
}

func (p *Provider) listFabricVersions(ctx context.Context, includeSnapshots bool) (*VersionList, error) {
	meta, err := p.getFabricMeta(ctx)
	if err != nil {
		return nil, err
	}

	var latest string
	out := make([]VersionInfo, 0, len(meta.games))
	for _, g := range meta.games {
		if !g.Stable && !includeSnapshots {
			continue
		}
		if g.Stable && latest == "" {
			latest = g.Version
		}
		vType := "snapshot"
		if g.Stable {
			vType = "release"
		}
		out = append(out, VersionInfo{
			ID:     g.Version,
			Type:   vType,
			Latest: g.Version == latest,
		})
	}
	return &VersionList{
		Engine:    EngineFabric,
		Latest:    latest,
		Versions:  out,
		FetchedAt: meta.fetched,
	}, nil
}

func (p *Provider) resolveFabricDownload(ctx context.Context, version string) (*DownloadArtifact, error) {
	meta, err := p.getFabricMeta(ctx)
	if err != nil {
		return nil, err
	}
	found := false
	for _, g := range meta.games {
		if g.Version == version {
			found = true
			break
		}
	}
	if !found {
		return nil, fmt.Errorf("%w: fabric %q", ErrVersionNotFound, version)
	}
	if meta.loader == "" || meta.installer == "" {
		return nil, fmt.Errorf("fabric loader/installer metadata unavailable")
	}

	dlURL := fmt.Sprintf(
		"%s/v2/versions/loader/%s/%s/%s/server/jar",
		p.fabricBaseURL,
		url.PathEscape(version),
		url.PathEscape(meta.loader),
		url.PathEscape(meta.installer),
	)
	return &DownloadArtifact{
		Engine:   EngineFabric,
		Version:  version,
		URL:      dlURL,
		Filename: fmt.Sprintf("fabric-server-mc.%s-loader.%s-launcher.%s.jar", version, meta.loader, meta.installer),
		HashAlgo: "none",
	}, nil
}

// --- Leaf (Winds-Studio/Leaf GitHub Releases) ---

type leafGHRelease struct {
	TagName     string    `json:"tag_name"`
	PublishedAt time.Time `json:"published_at"`
	Draft       bool      `json:"draft"`
	Assets      []struct {
		Name               string `json:"name"`
		Size               int64  `json:"size"`
		Digest             string `json:"digest"`
		BrowserDownloadURL string `json:"browser_download_url"`
	} `json:"assets"`
}

type leafVersionEntry struct {
	version     string
	filename    string
	downloadURL string
	sha256      string
	size        int64
	publishedAt time.Time
}

type leafReleaseCache struct {
	entries []leafVersionEntry
	fetched time.Time
}

func (p *Provider) getLeafReleases(ctx context.Context) (*leafReleaseCache, error) {
	p.mu.RLock()
	if p.leafCache != nil && time.Now().Before(p.leafCache.expiresAt) {
		val := p.leafCache.value
		p.mu.RUnlock()
		return val, nil
	}
	p.mu.RUnlock()

	endpoint := p.leafBaseURL + "/repos/Winds-Studio/Leaf/releases?per_page=30"
	var raw []leafGHRelease
	if err := p.fetchJSON(ctx, endpoint, &raw); err != nil {
		return nil, fmt.Errorf("fetch leaf releases: %w", err)
	}

	seen := make(map[string]struct{})
	entries := make([]leafVersionEntry, 0, len(raw))
	for _, r := range raw {
		if r.Draft {
			continue
		}
		ver := strings.TrimPrefix(strings.TrimSpace(r.TagName), "ver-")
		if ver == "" || !validVersionRe.MatchString(ver) {
			continue
		}
		if _, dup := seen[ver]; dup {
			continue
		}
		for _, a := range r.Assets {
			if strings.HasSuffix(strings.ToLower(a.Name), ".jar") && a.BrowserDownloadURL != "" {
				sha := strings.TrimPrefix(strings.ToLower(strings.TrimSpace(a.Digest)), "sha256:")
				seen[ver] = struct{}{}
				entries = append(entries, leafVersionEntry{
					version:     ver,
					filename:    a.Name,
					downloadURL: a.BrowserDownloadURL,
					sha256:      sha,
					size:        a.Size,
					publishedAt: r.PublishedAt,
				})
				break
			}
		}
	}

	sort.Slice(entries, func(i, j int) bool {
		return compareMCVersionDesc(entries[i].version, entries[j].version)
	})

	cache := &leafReleaseCache{
		entries: entries,
		fetched: time.Now().UTC(),
	}
	p.mu.Lock()
	p.leafCache = &cacheEntry[*leafReleaseCache]{
		value:     cache,
		expiresAt: time.Now().Add(p.cacheTTL),
	}
	p.mu.Unlock()

	return cache, nil
}

func (p *Provider) listLeafVersions(ctx context.Context) (*VersionList, error) {
	cache, err := p.getLeafReleases(ctx)
	if err != nil {
		return nil, err
	}

	var latest string
	if len(cache.entries) > 0 {
		latest = cache.entries[0].version
	}
	out := make([]VersionInfo, 0, len(cache.entries))
	for _, e := range cache.entries {
		rt := e.publishedAt
		out = append(out, VersionInfo{
			ID:          e.version,
			Type:        "release",
			ReleaseTime: &rt,
			Latest:      e.version == latest,
		})
	}
	return &VersionList{
		Engine:    EngineLeaf,
		Latest:    latest,
		Versions:  out,
		FetchedAt: cache.fetched,
	}, nil
}

func (p *Provider) resolveLeafDownload(ctx context.Context, version string) (*DownloadArtifact, error) {
	cache, err := p.getLeafReleases(ctx)
	if err != nil {
		return nil, err
	}
	for _, e := range cache.entries {
		if e.version == version {
			algo := "none"
			if e.sha256 != "" {
				algo = "sha256"
			}
			return &DownloadArtifact{
				Engine:   EngineLeaf,
				Version:  version,
				URL:      e.downloadURL,
				Filename: e.filename,
				HashAlgo: algo,
				Hash:     e.sha256,
				Size:     e.size,
			}, nil
		}
	}
	return nil, fmt.Errorf("%w: leaf %q", ErrVersionNotFound, version)
}

func (p *Provider) fetchJSON(ctx context.Context, endpoint string, dest any) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, endpoint, nil)
	if err != nil {
		return err
	}
	req.Header.Set("User-Agent", p.userAgent)
	req.Header.Set("Accept", "application/json")

	resp, err := p.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode == http.StatusNotFound {
		return ErrVersionNotFound
	}
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("upstream returned HTTP %d", resp.StatusCode)
	}

	limited := io.LimitReader(resp.Body, maxMetadataBytes)
	if err := json.NewDecoder(limited).Decode(dest); err != nil {
		return fmt.Errorf("decode JSON: %w", err)
	}
	return nil
}
