package javaenv

import (
	"archive/tar"
	"compress/gzip"
	"context"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	DefaultAdoptiumBaseURL = "https://api.adoptium.net"
	DefaultUserAgent       = "RedBerry-MC-Daemon/1.0 (+https://github.com/patrickwahler/redberry)"
	maxJREArchiveBytes     = 250 * 1024 * 1024 // 250 MiB safety cap
	maxJREExtractBytes     = 700 * 1024 * 1024 // 700 MiB extracted cap
)

var (
	javaVersionRe = regexp.MustCompile(`version "(\d+)(?:\.(\d+))?`)
)

// RequiredMajorVersion returns the minimum Java LTS major version required for
// the given Minecraft version string.
//   - Minecraft 26.x+ (2026+ releases) -> Java 25
//   - Minecraft 1.20.5+ / 1.21.x       -> Java 21
//   - Older versions                   -> Java 21 (compatible with 1.17+)
func RequiredMajorVersion(mcVersion string) int {
	v := strings.TrimSpace(mcVersion)
	base, _, _ := strings.Cut(v, "-")
	parts := strings.Split(base, ".")
	if len(parts) == 0 {
		return 21
	}
	major, err := strconv.Atoi(parts[0])
	if err != nil {
		return 21
	}
	if major >= 26 {
		return 25
	}
	return 21
}

// Manager locates or automatically provisions Eclipse Temurin JRE runtimes
// under <data-dir>/runtimes/java-<major>/.
type Manager struct {
	runtimesDir      string
	adoptiumBase     string
	goos             string
	goarch           string
	httpClient       *http.Client
	downloadClient   *http.Client
	detectSystemJava func(string) (int, bool)

	mu    sync.Mutex
	locks map[int]*sync.Mutex
}

// Options configures a Manager instance.
type Options struct {
	AdoptiumBaseURL  string
	GOOS             string
	GOARCH           string
	HTTPClient       *http.Client
	DownloadClient   *http.Client
	DetectSystemJava func(string) (int, bool)
}

// NewManager creates a Java runtime manager storing managed JREs in runtimesDir.
func NewManager(runtimesDir string, opts ...Options) *Manager {
	var o Options
	if len(opts) > 0 {
		o = opts[0]
	}
	if o.AdoptiumBaseURL == "" {
		o.AdoptiumBaseURL = DefaultAdoptiumBaseURL
	}
	if o.GOOS == "" {
		o.GOOS = runtime.GOOS
	}
	if o.GOARCH == "" {
		o.GOARCH = runtime.GOARCH
	}
	if o.HTTPClient == nil {
		o.HTTPClient = &http.Client{Timeout: 20 * time.Second}
	}
	if o.DownloadClient == nil {
		o.DownloadClient = &http.Client{Timeout: 10 * time.Minute}
	}
	if o.DetectSystemJava == nil {
		o.DetectSystemJava = detectSystemJavaMajor
	}
	return &Manager{
		runtimesDir:      runtimesDir,
		adoptiumBase:     strings.TrimRight(o.AdoptiumBaseURL, "/"),
		goos:             o.GOOS,
		goarch:           o.GOARCH,
		httpClient:       o.HTTPClient,
		downloadClient:   o.DownloadClient,
		detectSystemJava: o.DetectSystemJava,
		locks:            make(map[int]*sync.Mutex),
	}
}

func (m *Manager) versionLock(major int) *sync.Mutex {
	m.mu.Lock()
	defer m.mu.Unlock()
	l, ok := m.locks[major]
	if !ok {
		l = &sync.Mutex{}
		m.locks[major] = l
	}
	return l
}

func (m *Manager) managedBinaryPath(major int) string {
	bin := "java"
	if m.goos == "windows" {
		bin = "java.exe"
	}
	return filepath.Join(m.runtimesDir, fmt.Sprintf("java-%d", major), "bin", bin)
}

// ResolveLocal returns a usable local Java binary path if either a managed
// runtime for requiredMajor exists or the system `java` satisfies >= requiredMajor.
// Returns ("", false) when an automatic download is required.
func (m *Manager) ResolveLocal(requiredMajor int) (string, bool) {
	managed := m.managedBinaryPath(requiredMajor)
	if info, err := os.Stat(managed); err == nil && !info.IsDir() {
		return managed, true
	}

	if sysMajor, ok := m.detectSystemJava("java"); ok && sysMajor >= requiredMajor {
		return "java", true
	}

	return "", false
}

// EnsureJava returns a path to a Java binary supporting requiredMajor, downloading
// and verifying Eclipse Temurin JRE on Linux if the system Java is too old.
func (m *Manager) EnsureJava(ctx context.Context, requiredMajor int, logFn func(string)) (string, error) {
	if bin, ok := m.ResolveLocal(requiredMajor); ok {
		return bin, nil
	}

	lock := m.versionLock(requiredMajor)
	lock.Lock()
	defer lock.Unlock()

	// Re-check after acquiring per-version lock.
	if bin, ok := m.ResolveLocal(requiredMajor); ok {
		return bin, nil
	}

	if m.goos != "linux" {
		return "", fmt.Errorf("Java %d is required but not installed on %s; please install Java %d and try again", requiredMajor, m.goos, requiredMajor)
	}

	arch, err := adoptiumArch(m.goarch)
	if err != nil {
		return "", err
	}

	if logFn != nil {
		logFn(fmt.Sprintf("Java %d is required for this Minecraft version. Fetching Eclipse Temurin %d JRE (%s)...", requiredMajor, requiredMajor, arch))
	}

	pkg, err := m.fetchLatestAdoptiumAsset(ctx, requiredMajor, arch)
	if err != nil {
		return "", fmt.Errorf("fetch Adoptium Java %d metadata: %w", requiredMajor, err)
	}

	if err := os.MkdirAll(m.runtimesDir, 0o750); err != nil {
		return "", fmt.Errorf("create runtimes dir: %w", err)
	}

	tmpArchive := filepath.Join(m.runtimesDir, fmt.Sprintf(".java-%d-%d.tar.gz.tmp", requiredMajor, time.Now().UnixNano()))
	defer os.Remove(tmpArchive)

	if logFn != nil {
		logFn(fmt.Sprintf("Downloading %s (%.1f MB)...", pkg.Name, float64(pkg.Size)/(1024*1024)))
	}

	if err := m.downloadAndVerify(ctx, pkg.Link, pkg.Checksum, tmpArchive); err != nil {
		return "", fmt.Errorf("download Java %d JRE: %w", requiredMajor, err)
	}

	if logFn != nil {
		logFn(fmt.Sprintf("Verified SHA256. Extracting Java %d JRE...", requiredMajor))
	}

	stageDir := filepath.Join(m.runtimesDir, fmt.Sprintf(".java-%d-stage-%d", requiredMajor, time.Now().UnixNano()))
	if err := os.MkdirAll(stageDir, 0o750); err != nil {
		return "", fmt.Errorf("create JRE stage dir: %w", err)
	}
	defer os.RemoveAll(stageDir)

	if err := extractJRETarGz(tmpArchive, stageDir); err != nil {
		return "", fmt.Errorf("extract Java %d JRE: %w", requiredMajor, err)
	}

	targetDir := filepath.Join(m.runtimesDir, fmt.Sprintf("java-%d", requiredMajor))
	_ = os.RemoveAll(targetDir)
	if err := os.Rename(stageDir, targetDir); err != nil {
		return "", fmt.Errorf("activate Java %d JRE: %w", requiredMajor, err)
	}

	managed := m.managedBinaryPath(requiredMajor)
	if _, err := os.Stat(managed); err != nil {
		return "", fmt.Errorf("extracted Java %d JRE missing bin/java: %w", requiredMajor, err)
	}
	_ = os.Chmod(managed, 0o755)

	if logFn != nil {
		logFn(fmt.Sprintf("Java %d JRE installed successfully.", requiredMajor))
	}
	return managed, nil
}

type adoptiumAsset struct {
	Binary struct {
		Package struct {
			Name     string `json:"name"`
			Link     string `json:"link"`
			Checksum string `json:"checksum"`
			Size     int64  `json:"size"`
		} `json:"package"`
	} `json:"binary"`
}

type adoptiumPackage struct {
	Name     string
	Link     string
	Checksum string
	Size     int64
}

func (m *Manager) fetchLatestAdoptiumAsset(ctx context.Context, major int, arch string) (*adoptiumPackage, error) {
	url := fmt.Sprintf("%s/v3/assets/latest/%d/hotspot?architecture=%s&image_type=jre&os=linux&vendor=eclipse", m.adoptiumBase, major, arch)
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("User-Agent", DefaultUserAgent)
	req.Header.Set("Accept", "application/json")

	resp, err := m.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("Adoptium API returned HTTP %d", resp.StatusCode)
	}

	var assets []adoptiumAsset
	if err := json.NewDecoder(io.LimitReader(resp.Body, 2*1024*1024)).Decode(&assets); err != nil {
		return nil, fmt.Errorf("decode Adoptium response: %w", err)
	}
	if len(assets) == 0 || assets[0].Binary.Package.Link == "" {
		return nil, fmt.Errorf("no Adoptium Java %d JRE package found for linux/%s", major, arch)
	}
	p := assets[0].Binary.Package
	return &adoptiumPackage{
		Name:     p.Name,
		Link:     p.Link,
		Checksum: strings.ToLower(strings.TrimSpace(p.Checksum)),
		Size:     p.Size,
	}, nil
}

func (m *Manager) downloadAndVerify(ctx context.Context, downloadURL, expectedSHA256, destPath string) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, downloadURL, nil)
	if err != nil {
		return err
	}
	req.Header.Set("User-Agent", DefaultUserAgent)

	resp, err := m.downloadClient.Do(req)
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

	h := sha256.New()
	n, err := io.Copy(io.MultiWriter(f, h), io.LimitReader(resp.Body, maxJREArchiveBytes+1))
	if err != nil {
		return err
	}
	if n > maxJREArchiveBytes {
		return fmt.Errorf("JRE archive exceeds maximum allowed size")
	}

	if expectedSHA256 != "" {
		got := strings.ToLower(hex.EncodeToString(h.Sum(nil)))
		if subtle.ConstantTimeCompare([]byte(got), []byte(expectedSHA256)) != 1 {
			return fmt.Errorf("SHA256 mismatch: expected %s, got %s", expectedSHA256, got)
		}
	}
	return f.Close()
}

// extractJRETarGz extracts a Temurin tar.gz archive stripping the single top-level directory
// (e.g. jdk-25.0.5+2-jre/bin/java -> <destDir>/bin/java) while blocking path traversal.
func extractJRETarGz(archivePath, destDir string) error {
	f, err := os.Open(archivePath)
	if err != nil {
		return err
	}
	defer f.Close()

	gr, err := gzip.NewReader(f)
	if err != nil {
		return err
	}
	defer gr.Close()

	cleanDest := filepath.Clean(destDir)
	tr := tar.NewReader(gr)
	var totalBytes int64

	for {
		hdr, err := tr.Next()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			return err
		}

		// Strip top-level archive folder (e.g. jdk-25.0.5+2-jre/)
		slashName := strings.TrimPrefix(filepath.ToSlash(hdr.Name), "./")
		parts := strings.SplitN(slashName, "/", 2)
		if len(parts) < 2 || parts[1] == "" {
			continue
		}
		rel := filepath.Clean(filepath.FromSlash(parts[1]))
		if rel == "." || rel == ".." || strings.HasPrefix(rel, ".."+string(filepath.Separator)) || filepath.IsAbs(rel) {
			return fmt.Errorf("invalid path in JRE archive: %q", hdr.Name)
		}

		target := filepath.Join(cleanDest, rel)
		if target != cleanDest && !strings.HasPrefix(target, cleanDest+string(filepath.Separator)) {
			return fmt.Errorf("path traversal in JRE archive: %q", hdr.Name)
		}

		switch hdr.Typeflag {
		case tar.TypeDir:
			if err := os.MkdirAll(target, 0o755); err != nil {
				return err
			}
		case tar.TypeReg:
			if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
				return err
			}
			mode := os.FileMode(hdr.Mode) & 0o755
			if mode == 0 {
				mode = 0o644
			}
			out, err := os.OpenFile(target, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, mode)
			if err != nil {
				return err
			}
			remaining := maxJREExtractBytes - totalBytes
			if remaining < 0 {
				_ = out.Close()
				return fmt.Errorf("JRE archive exceeds max extracted size")
			}
			n, err := io.Copy(out, io.LimitReader(tr, remaining+1))
			if err != nil {
				_ = out.Close()
				return err
			}
			totalBytes += n
			if totalBytes > maxJREExtractBytes {
				_ = out.Close()
				return fmt.Errorf("JRE archive exceeds max extracted size")
			}
			if err := out.Close(); err != nil {
				return err
			}
		case tar.TypeSymlink:
			// Allow relative symlinks strictly within cleanDest (Temurin uses symlinks for lib/certs).
			if filepath.IsAbs(hdr.Linkname) {
				continue
			}
			resolved := filepath.Clean(filepath.Join(filepath.Dir(target), hdr.Linkname))
			if !strings.HasPrefix(resolved, cleanDest+string(filepath.Separator)) {
				return fmt.Errorf("unsafe symlink in JRE archive: %q -> %q", hdr.Name, hdr.Linkname)
			}
			if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
				return err
			}
			_ = os.Remove(target)
			if err := os.Symlink(hdr.Linkname, target); err != nil {
				return err
			}
		}
	}
	return nil
}

func adoptiumArch(goarch string) (string, error) {
	switch goarch {
	case "arm64":
		return "aarch64", nil
	case "amd64":
		return "x64", nil
	default:
		return "", fmt.Errorf("unsupported architecture for auto-Java download: %s", goarch)
	}
}

func detectSystemJavaMajor(javaBin string) (int, bool) {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()
	out, err := exec.CommandContext(ctx, javaBin, "-version").CombinedOutput()
	if err != nil {
		return 0, false
	}
	return parseJavaMajorVersion(string(out))
}

func parseJavaMajorVersion(output string) (int, bool) {
	m := javaVersionRe.FindStringSubmatch(output)
	if len(m) < 2 {
		return 0, false
	}
	major, err := strconv.Atoi(m[1])
	if err != nil {
		return 0, false
	}
	if major == 1 && len(m) >= 3 && m[2] != "" {
		if legacy, err := strconv.Atoi(m[2]); err == nil {
			return legacy, true
		}
	}
	return major, true
}
