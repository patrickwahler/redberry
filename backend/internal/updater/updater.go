package updater

import (
	"archive/tar"
	"bufio"
	"compress/gzip"
	"context"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	DefaultRepo          = "patrickwahler/redberry"
	DefaultAPIBaseURL    = "https://api.github.com"
	DefaultAssetName     = "redberry-linux-arm64.tar.gz"
	DefaultChecksumAsset = "checksums.txt"
	DefaultCacheTTL      = 15 * time.Minute

	// ExitCodeRestartForUpdate is returned by the daemon after a successful OTA binary swap.
	// Because it is non-zero, systemd (Restart=on-failure) restarts the service with the new binary
	// and runs ExecStartPost healthcheck-rollback.sh.
	ExitCodeRestartForUpdate = 75

	maxArchiveBytes  = 256 * 1024 * 1024 // 256 MiB
	maxChecksumBytes = 1 * 1024 * 1024   // 1 MiB
	maxBinaryBytes   = 256 * 1024 * 1024 // 256 MiB
)

var (
	ErrSelfUpdateUnsupported = errors.New("self-update is not supported in this environment")
	ErrUpdateInProgress      = errors.New("an update is already in progress")
	ErrNoUpdateAvailable     = errors.New("already running the latest version")
	ErrAssetNotFound         = errors.New("release does not contain the required ARM64 archive")
	ErrChecksumMissing       = errors.New("release does not contain a SHA256 checksum for the archive")
	ErrChecksumMismatch      = errors.New("SHA256 checksum verification failed")
)

// Status describes the current update availability and self-update capability.
type Status struct {
	CurrentVersion  string    `json:"current_version"`
	LatestVersion   string    `json:"latest_version"`
	UpdateAvailable bool      `json:"update_available"`
	ReleaseNotes    string    `json:"release_notes"`
	AssetURL        string    `json:"asset_url"`
	ChecksumURL     string    `json:"checksum_url"`
	PublishedAt     time.Time `json:"published_at,omitempty"`
	CanSelfUpdate   bool      `json:"can_self_update"`
	Reason          string    `json:"reason,omitempty"`
}

// ApplyResult is returned when an OTA update has been staged, verified, and swapped.
type ApplyResult struct {
	Status          string `json:"status"`
	PreviousVersion string `json:"previous_version"`
	NewVersion      string `json:"new_version"`
	DBBackupPath    string `json:"db_backup_path,omitempty"`
	Message         string `json:"message"`
}

// PendingUpdateMarker is written to <OptDir>/.pending-update for the systemd healthcheck script.
type PendingUpdateMarker struct {
	PreviousVersion string    `json:"previous_version"`
	TargetVersion   string    `json:"target_version"`
	AppliedAt       time.Time `json:"applied_at"`
	DBBackupPath    string    `json:"db_backup_path,omitempty"`
}

// Options configures the OTA Updater.
type Options struct {
	CurrentVersion string
	OptDir         string
	DataDir        string
	Repo           string
	APIBaseURL     string
	AssetName      string
	ChecksumAsset  string
	CacheTTL       time.Duration
	HTTPClient     *http.Client
	Logger         *slog.Logger
	OnRestart      func()
	GOOS           string
}

// Updater manages GitHub Releases version checks and atomic OTA self-updates with rollback support.
type Updater struct {
	currentVersion string
	optDir         string
	dataDir        string
	repo           string
	apiBaseURL     string
	assetName      string
	checksumAsset  string
	cacheTTL       time.Duration
	httpClient     *http.Client
	logger         *slog.Logger
	onRestart      func()
	goos           string

	cacheMu     sync.Mutex
	cached      *Status
	cachedAt    time.Time
	applyMu     sync.Mutex
	applying    bool
}

type githubRelease struct {
	TagName     string        `json:"tag_name"`
	Body        string        `json:"body"`
	PublishedAt time.Time     `json:"published_at"`
	Draft       bool          `json:"draft"`
	Prerelease  bool          `json:"prerelease"`
	Assets      []githubAsset `json:"assets"`
}

type githubAsset struct {
	Name               string `json:"name"`
	BrowserDownloadURL string `json:"browser_download_url"`
}

// New constructs a new Updater with safe defaults.
func New(opts Options) *Updater {
	repo := strings.TrimSpace(opts.Repo)
	if repo == "" {
		repo = strings.TrimSpace(os.Getenv("REDBERRY_UPDATE_REPO"))
	}
	if repo == "" {
		repo = DefaultRepo
	}

	apiBase := strings.TrimRight(strings.TrimSpace(opts.APIBaseURL), "/")
	if apiBase == "" {
		apiBase = DefaultAPIBaseURL
	}

	assetName := strings.TrimSpace(opts.AssetName)
	if assetName == "" {
		assetName = DefaultAssetName
	}

	checksumAsset := strings.TrimSpace(opts.ChecksumAsset)
	if checksumAsset == "" {
		checksumAsset = DefaultChecksumAsset
	}

	cacheTTL := opts.CacheTTL
	if cacheTTL <= 0 {
		cacheTTL = DefaultCacheTTL
	}

	client := opts.HTTPClient
	if client == nil {
		client = &http.Client{Timeout: 2 * time.Minute}
	}

	logger := opts.Logger
	if logger == nil {
		logger = slog.Default()
	}

	goos := strings.TrimSpace(opts.GOOS)
	if goos == "" {
		goos = runtime.GOOS
	}

	return &Updater{
		currentVersion: strings.TrimSpace(opts.CurrentVersion),
		optDir:         filepath.Clean(strings.TrimSpace(opts.OptDir)),
		dataDir:        filepath.Clean(strings.TrimSpace(opts.DataDir)),
		repo:           repo,
		apiBaseURL:     apiBase,
		assetName:      assetName,
		checksumAsset:  checksumAsset,
		cacheTTL:       cacheTTL,
		httpClient:     client,
		logger:         logger,
		onRestart:      opts.OnRestart,
		goos:           goos,
	}
}

// CheckForUpdate queries the GitHub Releases API (with a 15-minute in-memory cache)
// and compares the latest release semver against the running daemon version.
func (u *Updater) CheckForUpdate(ctx context.Context) (*Status, error) {
	return u.check(ctx, false)
}

// CheckForUpdateForce bypasses the cache and fetches the latest release metadata immediately.
func (u *Updater) CheckForUpdateForce(ctx context.Context) (*Status, error) {
	return u.check(ctx, true)
}

func (u *Updater) check(ctx context.Context, force bool) (*Status, error) {
	if !force {
		u.cacheMu.Lock()
		if u.cached != nil && time.Since(u.cachedAt) < u.cacheTTL {
			copyStatus := *u.cached
			u.cacheMu.Unlock()
			return &copyStatus, nil
		}
		u.cacheMu.Unlock()
	}

	releaseURL := fmt.Sprintf("%s/repos/%s/releases/latest", u.apiBaseURL, u.repo)
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, releaseURL, nil)
	if err != nil {
		return nil, fmt.Errorf("create release request: %w", err)
	}
	req.Header.Set("Accept", "application/vnd.github+json")
	req.Header.Set("User-Agent", fmt.Sprintf("RedBerry/%s", u.currentVersion))

	resp, err := u.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("fetch latest release: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("github releases API returned status %d", resp.StatusCode)
	}

	var rel githubRelease
	if err := json.NewDecoder(io.LimitReader(resp.Body, 2*1024*1024)).Decode(&rel); err != nil {
		return nil, fmt.Errorf("decode github release response: %w", err)
	}

	var assetURL, checksumURL string
	for _, a := range rel.Assets {
		switch a.Name {
		case u.assetName:
			assetURL = a.BrowserDownloadURL
		case u.checksumAsset:
			checksumURL = a.BrowserDownloadURL
		}
	}

	canUpdate, reason := u.canSelfUpdate()
	updateAvail := CompareSemver(u.currentVersion, rel.TagName) < 0

	status := &Status{
		CurrentVersion:  u.currentVersion,
		LatestVersion:   rel.TagName,
		UpdateAvailable: updateAvail,
		ReleaseNotes:    rel.Body,
		AssetURL:        assetURL,
		ChecksumURL:     checksumURL,
		PublishedAt:     rel.PublishedAt,
		CanSelfUpdate:   canUpdate,
		Reason:          reason,
	}

	u.cacheMu.Lock()
	copyForCache := *status
	u.cached = &copyForCache
	u.cachedAt = time.Now()
	u.cacheMu.Unlock()

	return status, nil
}

// ApplyUpdate downloads the latest release archive and checksums to <OptDir>/staging,
// strictly verifies SHA256, backs up <DataDir>/redberry.db (never touching instances/),
// saves the current binary to <OptDir>/redberry.prev, atomically swaps <OptDir>/redberry,
// writes <OptDir>/.pending-update, and triggers a graceful service restart.
func (u *Updater) ApplyUpdate(ctx context.Context) (*ApplyResult, error) {
	u.applyMu.Lock()
	if u.applying {
		u.applyMu.Unlock()
		return nil, ErrUpdateInProgress
	}
	u.applying = true
	u.applyMu.Unlock()

	defer func() {
		u.applyMu.Lock()
		u.applying = false
		u.applyMu.Unlock()
	}()

	if ok, reason := u.canSelfUpdate(); !ok {
		return nil, fmt.Errorf("%w: %s", ErrSelfUpdateUnsupported, reason)
	}

	status, err := u.CheckForUpdateForce(ctx)
	if err != nil {
		return nil, err
	}
	if !status.UpdateAvailable {
		return nil, ErrNoUpdateAvailable
	}
	if status.AssetURL == "" {
		return nil, ErrAssetNotFound
	}
	if status.ChecksumURL == "" {
		return nil, ErrChecksumMissing
	}

	stagingDir := filepath.Join(u.optDir, "staging")
	if err := os.RemoveAll(stagingDir); err != nil {
		return nil, fmt.Errorf("clean staging dir: %w", err)
	}
	if err := os.MkdirAll(stagingDir, 0o750); err != nil {
		return nil, fmt.Errorf("create staging dir: %w", err)
	}
	defer func() {
		_ = os.RemoveAll(stagingDir)
	}()

	archivePath := filepath.Join(stagingDir, u.assetName)
	checksumPath := filepath.Join(stagingDir, u.checksumAsset)

	u.logger.Info("downloading OTA update archive", "version", status.LatestVersion, "url", status.AssetURL)
	if err := u.downloadFile(ctx, status.AssetURL, archivePath, maxArchiveBytes); err != nil {
		return nil, fmt.Errorf("download update archive: %w", err)
	}

	if err := u.downloadFile(ctx, status.ChecksumURL, checksumPath, maxChecksumBytes); err != nil {
		return nil, fmt.Errorf("download checksums: %w", err)
	}

	expectedHash, err := parseChecksumFile(checksumPath, u.assetName)
	if err != nil {
		return nil, err
	}

	actualHash, err := sha256File(archivePath)
	if err != nil {
		return nil, fmt.Errorf("hash downloaded archive: %w", err)
	}

	if subtle.ConstantTimeCompare([]byte(strings.ToLower(expectedHash)), []byte(strings.ToLower(actualHash))) != 1 {
		u.logger.Error("OTA update SHA256 mismatch", "expected", expectedHash, "actual", actualHash)
		return nil, fmt.Errorf("%w: expected %s, got %s", ErrChecksumMismatch, expectedHash, actualHash)
	}
	u.logger.Info("OTA update SHA256 verified", "sha256", actualHash)

	stagedBinary := filepath.Join(stagingDir, "redberry.new")
	if err := extractBinaryFromTarGz(archivePath, stagedBinary); err != nil {
		return nil, fmt.Errorf("extract binary from archive: %w", err)
	}

	// Safety backup of SQLite database inside DataDir.
	// Strictly never touches <DataDir>/instances/.
	dbBackupPath, err := u.backupDatabase()
	if err != nil {
		return nil, fmt.Errorf("backup database before update: %w", err)
	}

	targetBinary := filepath.Join(u.optDir, "redberry")
	prevBinary := filepath.Join(u.optDir, "redberry.prev")
	markerPath := filepath.Join(u.optDir, ".pending-update")

	// Preserve current binary as redberry.prev for automatic rollback.
	if _, err := os.Stat(targetBinary); err == nil {
		prevTmp := filepath.Join(stagingDir, "redberry.prev.tmp")
		if err := copyFile(targetBinary, prevTmp, 0o755); err != nil {
			return nil, fmt.Errorf("backup current binary: %w", err)
		}
		if err := os.Rename(prevTmp, prevBinary); err != nil {
			return nil, fmt.Errorf("install rollback binary: %w", err)
		}
	}

	// Atomically replace /opt/redberry/redberry within the same filesystem.
	// Using rename avoids ETXTBSY on Linux while the current binary is running.
	if err := os.Rename(stagedBinary, targetBinary); err != nil {
		return nil, fmt.Errorf("atomic replace binary: %w", err)
	}

	marker := PendingUpdateMarker{
		PreviousVersion: u.currentVersion,
		TargetVersion:   status.LatestVersion,
		AppliedAt:       time.Now().UTC(),
		DBBackupPath:    dbBackupPath,
	}
	markerBytes, err := json.MarshalIndent(marker, "", "  ")
	if err != nil {
		return nil, fmt.Errorf("encode pending-update marker: %w", err)
	}
	if err := os.WriteFile(markerPath, markerBytes, 0o640); err != nil {
		return nil, fmt.Errorf("write pending-update marker: %w", err)
	}

	u.logger.Info("OTA update staged and swapped; triggering graceful restart",
		"previous_version", u.currentVersion,
		"new_version", status.LatestVersion,
		"db_backup", dbBackupPath,
	)

	result := &ApplyResult{
		Status:          "restarting",
		PreviousVersion: u.currentVersion,
		NewVersion:      status.LatestVersion,
		DBBackupPath:    dbBackupPath,
		Message:         fmt.Sprintf("Updated to %s. RedBerry is restarting and verifying health.", status.LatestVersion),
	}

	if u.onRestart != nil {
		u.onRestart()
	}

	return result, nil
}

func (u *Updater) canSelfUpdate() (bool, string) {
	if u.goos != "linux" {
		return false, fmt.Sprintf("Self-update is only supported on Linux installations (currently running on %s)", u.goos)
	}
	if u.optDir == "" {
		return false, "Application directory (OptDir) is not configured"
	}

	info, err := os.Stat(u.optDir)
	if err != nil {
		return false, fmt.Sprintf("Application directory %q is not accessible: %v", u.optDir, err)
	}
	if !info.IsDir() {
		return false, fmt.Sprintf("Application path %q is not a directory", u.optDir)
	}

	probe, err := os.CreateTemp(u.optDir, ".redberry-write-test-*")
	if err != nil {
		return false, fmt.Sprintf("Application directory %q is not writable", u.optDir)
	}
	probeName := probe.Name()
	_ = probe.Close()
	_ = os.Remove(probeName)

	return true, ""
}

func (u *Updater) downloadFile(ctx context.Context, url, destPath string, maxBytes int64) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return err
	}
	req.Header.Set("User-Agent", fmt.Sprintf("RedBerry/%s", u.currentVersion))

	resp, err := u.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("download returned HTTP %d", resp.StatusCode)
	}

	f, err := os.OpenFile(destPath, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o640)
	if err != nil {
		return err
	}
	defer f.Close()

	limited := io.LimitReader(resp.Body, maxBytes+1)
	written, err := io.Copy(f, limited)
	if err != nil {
		return err
	}
	if written > maxBytes {
		return fmt.Errorf("downloaded file exceeds safety limit of %d bytes", maxBytes)
	}
	return f.Sync()
}

func (u *Updater) backupDatabase() (string, error) {
	if u.dataDir == "" {
		return "", nil
	}
	dbPath := filepath.Join(u.dataDir, "redberry.db")
	if _, err := os.Stat(dbPath); errors.Is(err, os.ErrNotExist) {
		return "", nil
	} else if err != nil {
		return "", err
	}

	timestamp := time.Now().UTC().Format("20060102T150405Z")
	backupPath := filepath.Join(u.dataDir, fmt.Sprintf("redberry.db.pre-update-%s.bak", timestamp))
	if err := copyFile(dbPath, backupPath, 0o640); err != nil {
		return "", err
	}
	return backupPath, nil
}

func parseChecksumFile(path, targetFilename string) (string, error) {
	f, err := os.Open(path)
	if err != nil {
		return "", fmt.Errorf("open checksums file: %w", err)
	}
	defer f.Close()

	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		fields := strings.Fields(line)
		if len(fields) < 2 {
			continue
		}
		hash := fields[0]
		name := strings.TrimPrefix(fields[1], "*")
		name = filepath.Base(name)
		if name == targetFilename {
			if len(hash) != 64 {
				return "", fmt.Errorf("%w: invalid SHA256 length for %s", ErrChecksumMissing, targetFilename)
			}
			if _, err := hex.DecodeString(hash); err != nil {
				return "", fmt.Errorf("%w: invalid hex digest for %s", ErrChecksumMissing, targetFilename)
			}
			return hash, nil
		}
	}
	if err := scanner.Err(); err != nil {
		return "", fmt.Errorf("read checksums file: %w", err)
	}
	return "", fmt.Errorf("%w: %s not listed in checksums file", ErrChecksumMissing, targetFilename)
}

func sha256File(path string) (string, error) {
	f, err := os.Open(path)
	if err != nil {
		return "", err
	}
	defer f.Close()

	h := sha256.New()
	if _, err := io.Copy(h, f); err != nil {
		return "", err
	}
	return hex.EncodeToString(h.Sum(nil)), nil
}

func extractBinaryFromTarGz(archivePath, destPath string) error {
	f, err := os.Open(archivePath)
	if err != nil {
		return err
	}
	defer f.Close()

	gzr, err := gzip.NewReader(f)
	if err != nil {
		return fmt.Errorf("open gzip stream: %w", err)
	}
	defer gzr.Close()

	tr := tar.NewReader(gzr)
	for {
		hdr, err := tr.Next()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			return fmt.Errorf("read tar entry: %w", err)
		}
		if hdr.Typeflag != tar.TypeReg {
			continue
		}

		// Clean path and reject traversal attempts.
		cleanName := filepath.Clean(hdr.Name)
		if strings.HasPrefix(cleanName, "..") || filepath.IsAbs(cleanName) {
			continue
		}
		if filepath.Base(cleanName) != "redberry" {
			continue
		}

		out, err := os.OpenFile(destPath, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o755)
		if err != nil {
			return err
		}
		written, copyErr := io.Copy(out, io.LimitReader(tr, maxBinaryBytes+1))
		syncErr := out.Sync()
		closeErr := out.Close()

		if copyErr != nil {
			return copyErr
		}
		if written > maxBinaryBytes {
			return fmt.Errorf("extracted binary exceeds safety limit")
		}
		if syncErr != nil {
			return syncErr
		}
		if closeErr != nil {
			return closeErr
		}
		return nil
	}

	return fmt.Errorf("binary 'redberry' not found in archive")
}

func copyFile(src, dst string, mode os.FileMode) error {
	in, err := os.Open(src)
	if err != nil {
		return err
	}
	defer in.Close()

	out, err := os.OpenFile(dst, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, mode)
	if err != nil {
		return err
	}
	if _, err := io.Copy(out, in); err != nil {
		_ = out.Close()
		return err
	}
	if err := out.Sync(); err != nil {
		_ = out.Close()
		return err
	}
	return out.Close()
}

type semver struct {
	major      int
	minor      int
	patch      int
	prerelease string
}

func parseSemver(raw string) (semver, bool) {
	s := strings.TrimSpace(raw)
	s = strings.TrimPrefix(s, "v")
	if idx := strings.IndexByte(s, '+'); idx >= 0 {
		s = s[:idx]
	}

	var pre string
	if idx := strings.IndexByte(s, '-'); idx >= 0 {
		pre = s[idx+1:]
		s = s[:idx]
	}

	parts := strings.Split(s, ".")
	if len(parts) < 2 || len(parts) > 3 {
		return semver{}, false
	}

	maj, err := strconv.Atoi(parts[0])
	if err != nil || maj < 0 {
		return semver{}, false
	}
	min, err := strconv.Atoi(parts[1])
	if err != nil || min < 0 {
		return semver{}, false
	}
	pat := 0
	if len(parts) == 3 {
		pat, err = strconv.Atoi(parts[2])
		if err != nil || pat < 0 {
			return semver{}, false
		}
	}

	return semver{major: maj, minor: min, patch: pat, prerelease: pre}, true
}

// CompareSemver compares two semantic version strings (with optional leading "v").
// Returns -1 if a < b, 0 if a == b, and 1 if a > b.
func CompareSemver(a, b string) int {
	va, okA := parseSemver(a)
	vb, okB := parseSemver(b)
	if !okA || !okB {
		return strings.Compare(strings.TrimPrefix(strings.TrimSpace(a), "v"), strings.TrimPrefix(strings.TrimSpace(b), "v"))
	}

	if va.major != vb.major {
		if va.major < vb.major {
			return -1
		}
		return 1
	}
	if va.minor != vb.minor {
		if va.minor < vb.minor {
			return -1
		}
		return 1
	}
	if va.patch != vb.patch {
		if va.patch < vb.patch {
			return -1
		}
		return 1
	}

	// Release has higher precedence than prerelease (SemVer 2.0.0 §11.3).
	if va.prerelease == "" && vb.prerelease != "" {
		return 1
	}
	if va.prerelease != "" && vb.prerelease == "" {
		return -1
	}
	return strings.Compare(va.prerelease, vb.prerelease)
}
