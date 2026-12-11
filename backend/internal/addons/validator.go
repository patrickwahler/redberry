package addons

import (
	"archive/zip"
	"errors"
	"fmt"
	"path/filepath"
	"regexp"
	"strings"
)

const (
	CodeUnsupportedEngine   = "UNSUPPORTED_ENGINE"
	CodeInvalidJAR          = "INVALID_JAR"
	CodeEngineMismatch      = "ENGINE_MISMATCH"
	CodeInvalidFilename     = "INVALID_FILENAME"
	CodeNoCompatibleVersion = "NO_COMPATIBLE_VERSION"
)

var (
	// Strict base filename pattern: safe ASCII characters ending in .jar or .jar.disabled.
	validFilenameRe  = regexp.MustCompile(`^[A-Za-z0-9._+-]{1,128}(\.jar|\.jar\.disabled)$`)
	validProjectIDRe = regexp.MustCompile(`^[A-Za-z0-9_-]{1,64}$`)

	ErrAddonNotFound = errors.New("addon not found")
	ErrAddonConflict = errors.New("target addon filename already exists")
)

// AddonError represents a structured domain error with a machine-readable code.
type AddonError struct {
	Code    string
	Message string
	Err     error
}

func (e *AddonError) Error() string {
	return e.Message
}

func (e *AddonError) Unwrap() error {
	return e.Err
}

// EngineCapability describes addon support for a Minecraft server engine.
type EngineCapability struct {
	Supported         bool
	Kind              string   // "plugins" | "mods" | "none"
	DirName           string   // "plugins" | "mods" | ""
	ModrinthLoaders   []string // e.g. ["paper","spigot","bukkit","purpur"]
	ModrinthFacetCats []string // e.g. ["categories:paper", ...]
}

// CapabilityForEngine returns the addon capability metadata for the given engine.
func CapabilityForEngine(engine string) EngineCapability {
	switch strings.ToLower(strings.TrimSpace(engine)) {
	case "paper", "purpur", "leaf":
		return EngineCapability{
			Supported:       true,
			Kind:            "plugins",
			DirName:         "plugins",
			ModrinthLoaders: []string{"paper", "spigot", "bukkit", "purpur"},
			ModrinthFacetCats: []string{
				"categories:paper",
				"categories:spigot",
				"categories:bukkit",
				"categories:purpur",
			},
		}
	case "folia":
		return EngineCapability{
			Supported:         true,
			Kind:              "plugins",
			DirName:           "plugins",
			ModrinthLoaders:   []string{"folia"},
			ModrinthFacetCats: []string{"categories:folia"},
		}
	case "fabric":
		return EngineCapability{
			Supported:         true,
			Kind:              "mods",
			DirName:           "mods",
			ModrinthLoaders:   []string{"fabric"},
			ModrinthFacetCats: []string{"categories:fabric"},
		}
	default:
		return EngineCapability{
			Supported: false,
			Kind:      "none",
			DirName:   "",
		}
	}
}

// ValidateFilename enforces strict base filename rules and blocks path traversal and null bytes.
func ValidateFilename(name string) error {
	if name == "" ||
		strings.ContainsAny(name, "/\\\x00") ||
		strings.Contains(name, "..") ||
		filepath.Base(name) != name ||
		!validFilenameRe.MatchString(name) {
		return &AddonError{
			Code:    CodeInvalidFilename,
			Message: "invalid addon filename: must be 1-128 safe characters ending in .jar or .jar.disabled",
		}
	}
	return nil
}

// SanitizeDownloadedFilename normalizes an upstream (e.g. Modrinth) filename into a strict safe .jar filename.
func SanitizeDownloadedFilename(raw string) (string, error) {
	base := filepath.Base(strings.ReplaceAll(strings.TrimSpace(raw), "\\", "/"))
	if base == "" || base == "." || base == ".." {
		return "", &AddonError{
			Code:    CodeInvalidFilename,
			Message: "upstream filename is empty or invalid",
		}
	}
	// Replace whitespace with underscores and strip any characters outside the allowed set.
	var b strings.Builder
	b.Grow(len(base))
	for i := 0; i < len(base); i++ {
		c := base[i]
		switch {
		case (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '.' || c == '_' || c == '+' || c == '-':
			b.WriteByte(c)
		case c == ' ':
			b.WriteByte('_')
		}
	}
	cleaned := b.String()
	for strings.Contains(cleaned, "..") {
		cleaned = strings.ReplaceAll(cleaned, "..", ".")
	}
	if !strings.HasSuffix(cleaned, ".jar") {
		cleaned += ".jar"
	}
	// Ensure stem length <= 128.
	stem := strings.TrimSuffix(cleaned, ".jar")
	if len(stem) == 0 {
		return "", &AddonError{
			Code:    CodeInvalidFilename,
			Message: "upstream filename has no valid characters",
		}
	}
	if len(stem) > 128 {
		stem = stem[:128]
	}
	cleaned = stem + ".jar"
	if err := ValidateFilename(cleaned); err != nil {
		return "", err
	}
	return cleaned, nil
}

// ValidateProjectID verifies a Modrinth project ID or slug against path injection.
func ValidateProjectID(projectID string) error {
	if !validProjectIDRe.MatchString(projectID) {
		return &AddonError{
			Code:    CodeInvalidFilename,
			Message: "invalid Modrinth project_id",
		}
	}
	return nil
}

// JARInspection summarizes detected loader metadata inside a JAR archive.
type JARInspection struct {
	HasFabric bool
	HasPlugin bool
	HasForge  bool
}

// InspectJAR opens a JAR/ZIP archive and detects Fabric, Bukkit/Paper/Bungee, and Forge/NeoForge metadata files.
func InspectJAR(path string) (JARInspection, error) {
	zr, err := zip.OpenReader(path)
	if err != nil {
		return JARInspection{}, &AddonError{
			Code:    CodeInvalidJAR,
			Message: "uploaded file is not a valid JAR/ZIP archive",
			Err:     err,
		}
	}
	defer zr.Close()

	if len(zr.File) == 0 {
		return JARInspection{}, &AddonError{
			Code:    CodeInvalidJAR,
			Message: "JAR archive is empty",
		}
	}

	var info JARInspection
	for _, f := range zr.File {
		name := strings.TrimPrefix(strings.ReplaceAll(f.Name, "\\", "/"), "./")
		switch name {
		case "fabric.mod.json":
			info.HasFabric = true
		case "plugin.yml", "paper-plugin.yml", "bungee.yml":
			info.HasPlugin = true
		case "META-INF/mods.toml", "META-INF/neoforge.mods.toml":
			info.HasForge = true
		}
	}
	return info, nil
}

// ValidateJAR verifies that path is a real ZIP/JAR archive compatible with the target server engine.
func ValidateJAR(path, engine string) error {
	cap := CapabilityForEngine(engine)
	if !cap.Supported {
		return &AddonError{
			Code:    CodeUnsupportedEngine,
			Message: fmt.Sprintf("engine %q does not support plugins or mods", engine),
		}
	}

	info, err := InspectJAR(path)
	if err != nil {
		return err
	}

	switch cap.Kind {
	case "plugins":
		if info.HasFabric && !info.HasPlugin {
			return &AddonError{
				Code:    CodeEngineMismatch,
				Message: fmt.Sprintf("This JAR is a Fabric mod, which is incompatible with %s (expects plugins).", engine),
			}
		}
		if info.HasForge && !info.HasPlugin {
			return &AddonError{
				Code:    CodeEngineMismatch,
				Message: fmt.Sprintf("This JAR is a Forge/NeoForge mod, which is incompatible with %s (expects plugins).", engine),
			}
		}
	case "mods":
		if info.HasPlugin && !info.HasFabric {
			return &AddonError{
				Code:    CodeEngineMismatch,
				Message: fmt.Sprintf("This JAR is a Paper/Bukkit plugin, which is incompatible with %s (expects Fabric mods).", engine),
			}
		}
		if info.HasForge && !info.HasFabric {
			return &AddonError{
				Code:    CodeEngineMismatch,
				Message: fmt.Sprintf("This JAR is a Forge/NeoForge mod, which is incompatible with %s (expects Fabric mods).", engine),
			}
		}
	}

	return nil
}
