package addons

import (
	"context"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	"github.com/patrickwahler/redberry/internal/instances"
)

const (
	// MaxUploadBytes is the maximum allowed JAR size for uploads and Modrinth downloads (100 MiB).
	MaxUploadBytes int64 = 100 * 1024 * 1024
)

// InstanceProvider abstracts instance lookup and directory resolution.
type InstanceProvider interface {
	Get(ctx context.Context, id string) (*instances.InstanceView, error)
	InstanceDir(id string) (string, error)
}

// AddonItem represents an installed plugin or mod file in an instance's plugins/ or mods/ folder.
type AddonItem struct {
	Filename   string    `json:"filename"`
	Name       string    `json:"name"`
	Enabled    bool      `json:"enabled"`
	SizeBytes  int64     `json:"size_bytes"`
	ModifiedAt time.Time `json:"modified_at"`
}

// ListResponse is returned by GET /api/instances/{id}/addons.
type ListResponse struct {
	Supported bool        `json:"supported"`
	Kind      string      `json:"kind"`
	Engine    string      `json:"engine"`
	MCVersion string      `json:"mc_version"`
	Items     []AddonItem `json:"items"`
}

// InstallResult is returned by POST /api/instances/{id}/addons/install.
type InstallResult struct {
	Item                 AddonItem `json:"item"`
	VersionNumber        string    `json:"version_number"`
	RequiredDependencies []string  `json:"required_dependencies"`
}

// Options configures optional Manager settings (mainly for testing or custom HTTP clients).
type Options struct {
	ModrinthBaseURL string
	HTTPClient      *http.Client
	Logger          *slog.Logger
}

// Manager coordinates plugin/mod listing, validated uploads, toggling, deletion, and Modrinth installs.
type Manager struct {
	instances       InstanceProvider
	modrinthBaseURL string
	httpClient      *http.Client
	logger          *slog.Logger
}

// NewManager constructs an Addons Manager.
func NewManager(instProvider InstanceProvider, opts ...Options) *Manager {
	var opt Options
	if len(opts) > 0 {
		opt = opts[0]
	}
	baseURL := strings.TrimRight(strings.TrimSpace(opt.ModrinthBaseURL), "/")
	if baseURL == "" {
		baseURL = DefaultModrinthBaseURL
	}
	client := opt.HTTPClient
	if client == nil {
		client = &http.Client{
			Timeout: 60 * time.Second,
		}
	}
	logger := opt.Logger
	if logger == nil {
		logger = slog.Default()
	}
	return &Manager{
		instances:       instProvider,
		modrinthBaseURL: baseURL,
		httpClient:      client,
		logger:          logger,
	}
}

// List returns the addon capability metadata and all installed plugins/mods for an instance.
func (m *Manager) List(ctx context.Context, instanceID string) (*ListResponse, error) {
	inst, err := m.instances.Get(ctx, instanceID)
	if err != nil {
		return nil, err
	}
	cap := CapabilityForEngine(inst.Engine)
	resp := &ListResponse{
		Supported: cap.Supported,
		Kind:      cap.Kind,
		Engine:    inst.Engine,
		MCVersion: inst.MCVersion,
		Items:     []AddonItem{},
	}
	if !cap.Supported {
		return resp, nil
	}

	addonDir, err := m.addonDir(instanceID, cap)
	if err != nil {
		return nil, err
	}

	entries, err := os.ReadDir(addonDir)
	if err != nil {
		if os.IsNotExist(err) {
			return resp, nil
		}
		return nil, fmt.Errorf("read %s directory: %w", cap.DirName, err)
	}

	for _, entry := range entries {
		if entry.IsDir() {
			continue
		}
		name := entry.Name()
		if err := ValidateFilename(name); err != nil {
			continue
		}
		info, err := entry.Info()
		if err != nil || !info.Mode().IsRegular() {
			continue
		}
		resp.Items = append(resp.Items, buildAddonItem(name, info))
	}

	sort.Slice(resp.Items, func(i, j int) bool {
		li := strings.ToLower(resp.Items[i].Name)
		lj := strings.ToLower(resp.Items[j].Name)
		if li != lj {
			return li < lj
		}
		return resp.Items[i].Filename < resp.Items[j].Filename
	})

	return resp, nil
}

// Upload streams, validates (ZIP/JAR + engine compatibility), and atomically installs an uploaded addon file.
func (m *Manager) Upload(ctx context.Context, instanceID, filename string, r io.Reader) (*AddonItem, error) {
	inst, cap, addonDir, err := m.resolveSupported(ctx, instanceID)
	if err != nil {
		return nil, err
	}
	if err := ValidateFilename(filename); err != nil {
		return nil, err
	}
	destPath, err := safeJoin(addonDir, filename)
	if err != nil {
		return nil, err
	}
	if err := os.MkdirAll(addonDir, 0o750); err != nil {
		return nil, fmt.Errorf("create %s directory: %w", cap.DirName, err)
	}

	tmp, err := os.CreateTemp(addonDir, ".redberry-upload-*.tmp")
	if err != nil {
		return nil, fmt.Errorf("create temp upload file: %w", err)
	}
	tmpPath := tmp.Name()
	cleanup := true
	defer func() {
		if cleanup {
			_ = os.Remove(tmpPath)
		}
	}()

	n, copyErr := io.Copy(tmp, io.LimitReader(r, MaxUploadBytes+1))
	syncErr := tmp.Sync()
	closeErr := tmp.Close()
	if copyErr != nil {
		return nil, fmt.Errorf("write uploaded file: %w", copyErr)
	}
	if n > MaxUploadBytes {
		return nil, &AddonError{
			Code:    CodeInvalidJAR,
			Message: fmt.Sprintf("uploaded file exceeds maximum allowed size of %d MiB", MaxUploadBytes/(1024*1024)),
		}
	}
	if syncErr != nil {
		return nil, fmt.Errorf("sync uploaded file: %w", syncErr)
	}
	if closeErr != nil {
		return nil, fmt.Errorf("close uploaded file: %w", closeErr)
	}

	if err := ValidateJAR(tmpPath, inst.Engine); err != nil {
		return nil, err
	}

	if err := os.Chmod(tmpPath, 0o640); err != nil {
		return nil, fmt.Errorf("chmod uploaded addon: %w", err)
	}
	if err := os.Rename(tmpPath, destPath); err != nil {
		return nil, fmt.Errorf("commit uploaded addon: %w", err)
	}
	cleanup = false

	info, err := os.Stat(destPath)
	if err != nil {
		return nil, fmt.Errorf("stat installed addon: %w", err)
	}
	item := buildAddonItem(filename, info)
	m.logger.Info("addon uploaded", "instance", instanceID, "kind", cap.Kind, "filename", filename, "size", info.Size())
	return &item, nil
}

// Toggle flips an addon between enabled (.jar) and disabled (.jar.disabled).
func (m *Manager) Toggle(ctx context.Context, instanceID, filename string) (*AddonItem, error) {
	_, cap, addonDir, err := m.resolveSupported(ctx, instanceID)
	if err != nil {
		return nil, err
	}
	if err := ValidateFilename(filename); err != nil {
		return nil, err
	}

	var targetName string
	if strings.HasSuffix(filename, ".jar.disabled") {
		targetName = strings.TrimSuffix(filename, ".disabled")
	} else if strings.HasSuffix(filename, ".jar") {
		targetName = filename + ".disabled"
	} else {
		return nil, &AddonError{
			Code:    CodeInvalidFilename,
			Message: "addon filename must end in .jar or .jar.disabled",
		}
	}

	srcPath, err := safeJoin(addonDir, filename)
	if err != nil {
		return nil, err
	}
	dstPath, err := safeJoin(addonDir, targetName)
	if err != nil {
		return nil, err
	}

	if _, err := os.Stat(srcPath); err != nil {
		if os.IsNotExist(err) {
			return nil, ErrAddonNotFound
		}
		return nil, fmt.Errorf("stat addon: %w", err)
	}
	if _, err := os.Stat(dstPath); err == nil {
		return nil, ErrAddonConflict
	}

	if err := os.Rename(srcPath, dstPath); err != nil {
		return nil, fmt.Errorf("toggle addon: %w", err)
	}

	info, err := os.Stat(dstPath)
	if err != nil {
		return nil, fmt.Errorf("stat toggled addon: %w", err)
	}
	item := buildAddonItem(targetName, info)
	m.logger.Info("addon toggled", "instance", instanceID, "kind", cap.Kind, "from", filename, "to", targetName)
	return &item, nil
}

// Delete removes an installed addon file from the instance's plugins/ or mods/ directory.
func (m *Manager) Delete(ctx context.Context, instanceID, filename string) error {
	_, cap, addonDir, err := m.resolveSupported(ctx, instanceID)
	if err != nil {
		return err
	}
	if err := ValidateFilename(filename); err != nil {
		return err
	}

	targetPath, err := safeJoin(addonDir, filename)
	if err != nil {
		return err
	}
	if _, err := os.Stat(targetPath); err != nil {
		if os.IsNotExist(err) {
			return ErrAddonNotFound
		}
		return fmt.Errorf("stat addon: %w", err)
	}
	if err := os.Remove(targetPath); err != nil {
		return fmt.Errorf("delete addon: %w", err)
	}
	m.logger.Info("addon deleted", "instance", instanceID, "kind", cap.Kind, "filename", filename)
	return nil
}

// Search queries Modrinth v2 for plugins/mods compatible with the instance's engine and MC version.
func (m *Manager) Search(ctx context.Context, instanceID, query string, limit int) (*SearchResponse, error) {
	inst, cap, _, err := m.resolveSupported(ctx, instanceID)
	if err != nil {
		return nil, err
	}
	hits, err := m.modrinthSearch(ctx, cap, inst.MCVersion, query, limit)
	if err != nil {
		return nil, err
	}
	return &SearchResponse{
		Engine:    inst.Engine,
		MCVersion: inst.MCVersion,
		Kind:      cap.Kind,
		Hits:      hits,
	}, nil
}

// Install resolves a compatible Modrinth version, verifies SHA-512, validates the JAR, and installs it atomically.
func (m *Manager) Install(ctx context.Context, instanceID, projectID string) (*InstallResult, error) {
	inst, cap, addonDir, err := m.resolveSupported(ctx, instanceID)
	if err != nil {
		return nil, err
	}
	projectID = strings.TrimSpace(projectID)
	if err := ValidateProjectID(projectID); err != nil {
		return nil, err
	}

	versions, err := m.modrinthCompatibleVersions(ctx, projectID, cap, inst.MCVersion)
	if err != nil {
		return nil, err
	}
	ver, file := selectModrinthVersion(versions)
	if ver == nil || file == nil {
		return nil, &AddonError{
			Code:    CodeNoCompatibleVersion,
			Message: fmt.Sprintf("No compatible version found on Modrinth for %s %s", inst.Engine, inst.MCVersion),
		}
	}

	filename, err := SanitizeDownloadedFilename(file.Filename)
	if err != nil {
		return nil, err
	}
	destPath, err := safeJoin(addonDir, filename)
	if err != nil {
		return nil, err
	}
	if err := os.MkdirAll(addonDir, 0o750); err != nil {
		return nil, fmt.Errorf("create %s directory: %w", cap.DirName, err)
	}

	tmp, err := os.CreateTemp(addonDir, ".redberry-modrinth-*.tmp")
	if err != nil {
		return nil, fmt.Errorf("create temp download file: %w", err)
	}
	tmpPath := tmp.Name()
	_ = tmp.Close()

	cleanup := true
	defer func() {
		if cleanup {
			_ = os.Remove(tmpPath)
		}
	}()

	expectedSHA512 := file.Hashes["sha512"]
	if err := m.downloadAndVerifySHA512(ctx, file.URL, expectedSHA512, tmpPath); err != nil {
		return nil, err
	}

	if err := ValidateJAR(tmpPath, inst.Engine); err != nil {
		return nil, err
	}

	if err := os.Chmod(tmpPath, 0o640); err != nil {
		return nil, fmt.Errorf("chmod downloaded addon: %w", err)
	}
	if err := os.Rename(tmpPath, destPath); err != nil {
		return nil, fmt.Errorf("commit downloaded addon: %w", err)
	}
	cleanup = false

	info, err := os.Stat(destPath)
	if err != nil {
		return nil, fmt.Errorf("stat installed addon: %w", err)
	}
	item := buildAddonItem(filename, info)
	deps := extractRequiredDependencies(ver.Dependencies)

	m.logger.Info("addon installed from Modrinth",
		"instance", instanceID,
		"project_id", projectID,
		"version", ver.VersionNumber,
		"filename", filename,
	)

	return &InstallResult{
		Item:                 item,
		VersionNumber:        ver.VersionNumber,
		RequiredDependencies: deps,
	}, nil
}

func (m *Manager) resolveSupported(ctx context.Context, instanceID string) (*instances.InstanceView, EngineCapability, string, error) {
	inst, err := m.instances.Get(ctx, instanceID)
	if err != nil {
		return nil, EngineCapability{}, "", err
	}
	cap := CapabilityForEngine(inst.Engine)
	if !cap.Supported {
		return nil, cap, "", &AddonError{
			Code:    CodeUnsupportedEngine,
			Message: fmt.Sprintf("engine %q does not support plugins or mods", inst.Engine),
		}
	}
	dir, err := m.addonDir(instanceID, cap)
	if err != nil {
		return nil, cap, "", err
	}
	return inst, cap, dir, nil
}

func (m *Manager) addonDir(instanceID string, cap EngineCapability) (string, error) {
	instDir, err := m.instances.InstanceDir(instanceID)
	if err != nil {
		return "", err
	}
	return safeJoin(instDir, cap.DirName)
}

func safeJoin(baseDir, name string) (string, error) {
	cleanBase := filepath.Clean(baseDir)
	full := filepath.Join(cleanBase, name)
	rel, err := filepath.Rel(cleanBase, full)
	if err != nil || rel == "." || strings.HasPrefix(rel, "..") || filepath.IsAbs(rel) {
		return "", &AddonError{
			Code:    CodeInvalidFilename,
			Message: "invalid path traversal detected",
		}
	}
	return full, nil
}

func buildAddonItem(filename string, info os.FileInfo) AddonItem {
	enabled := !strings.HasSuffix(filename, ".jar.disabled")
	name := filename
	if !enabled {
		name = strings.TrimSuffix(filename, ".jar.disabled")
	} else {
		name = strings.TrimSuffix(filename, ".jar")
	}
	return AddonItem{
		Filename:   filename,
		Name:       name,
		Enabled:    enabled,
		SizeBytes:  info.Size(),
		ModifiedAt: info.ModTime().UTC(),
	}
}
