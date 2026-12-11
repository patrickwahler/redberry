package backups

import (
	"archive/tar"
	"archive/zip"
	"compress/gzip"
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"path"
	"path/filepath"
	"strings"
	"time"

	"github.com/patrickwahler/redberry/internal/minecraft"
)

const (
	// MaxWorldUploadBytes caps uploaded world archives at 2 GiB.
	MaxWorldUploadBytes int64 = 2 * 1024 * 1024 * 1024
	// MaxWorldExtractBytes caps total extracted world size at 8 GiB to prevent zip/gzip bombs.
	MaxWorldExtractBytes int64 = 8 * 1024 * 1024 * 1024
	// MaxWorldFiles caps total extracted files to protect Raspberry Pi inodes/filesystem.
	MaxWorldFiles = 100000

	CodeInvalidWorldArchive = "INVALID_WORLD_ARCHIVE"
	CodeInstanceRunning     = "INSTANCE_RUNNING"
)

// ErrInvalidWorldArchive indicates the uploaded file is not a valid Minecraft world archive.
var ErrInvalidWorldArchive = errors.New("invalid world archive")

// WorldImportError is a structured validation error returned during world import.
type WorldImportError struct {
	Code    string
	Message string
	Err     error
}

func (e *WorldImportError) Error() string {
	return e.Message
}

func (e *WorldImportError) Unwrap() error {
	return e.Err
}

func invalidWorldArchive(msg string) error {
	return &WorldImportError{
		Code:    CodeInvalidWorldArchive,
		Message: msg,
		Err:     ErrInvalidWorldArchive,
	}
}

// WorldImportResult summarizes a completed Minecraft world import.
type WorldImportResult struct {
	Imported       bool   `json:"imported"`
	LevelName      string `json:"level_name"`
	FilesExtracted int    `json:"files_extracted"`
	SizeBytes      int64  `json:"size_bytes"`
	BackupCreated  bool   `json:"backup_created"`
	BackupFilename string `json:"backup_filename,omitempty"`
}

type archiveFormat string

const (
	archiveFormatZip   archiveFormat = "zip"
	archiveFormatTarGz archiveFormat = "targz"
)

// ImportWorld validates and atomically imports a Minecraft world archive (.zip, .tar.gz, .tgz)
// into the instance's configured level-name directory.
func (m *Manager) ImportWorld(ctx context.Context, instanceID, origFilename string, r io.Reader, createBackup bool) (*WorldImportResult, error) {
	instDir, err := m.instances.InstanceDir(instanceID)
	if err != nil {
		return nil, err
	}
	if _, err := m.store.GetInstance(ctx, instanceID); err != nil {
		return nil, err
	}
	if m.isInstanceActive(instanceID) {
		return nil, ErrBackupRunning
	}

	format, err := detectWorldArchiveFormat(origFilename)
	if err != nil {
		return nil, err
	}

	if err := ctx.Err(); err != nil {
		return nil, err
	}

	if err := os.MkdirAll(instDir, 0o750); err != nil {
		return nil, fmt.Errorf("ensure instance directory: %w", err)
	}

	// Stream upload to a temporary file inside the instance directory so large worlds
	// never sit in Raspberry Pi RAM.
	tmpFile, err := os.CreateTemp(instDir, ".redberry-world-upload-*")
	if err != nil {
		return nil, fmt.Errorf("create temp upload file: %w", err)
	}
	tmpPath := tmpFile.Name()
	defer func() {
		_ = os.Remove(tmpPath)
	}()

	written, copyErr := io.Copy(tmpFile, io.LimitReader(r, MaxWorldUploadBytes+1))
	closeErr := tmpFile.Close()
	if copyErr != nil {
		return nil, fmt.Errorf("read world upload: %w", copyErr)
	}
	if closeErr != nil {
		return nil, fmt.Errorf("close temp upload file: %w", closeErr)
	}
	if written == 0 {
		return nil, invalidWorldArchive("Uploaded archive is empty")
	}
	if written > MaxWorldUploadBytes {
		return nil, invalidWorldArchive("World archive exceeds maximum allowed upload size (2 GiB)")
	}

	levelName, err := resolveInstanceLevelName(instDir)
	if err != nil {
		return nil, err
	}

	// Pass 1: inspect archive entries for security (ZipSlip/symlinks) and locate level.dat.
	var stripPrefix string
	switch format {
	case archiveFormatZip:
		stripPrefix, err = inspectZipWorld(ctx, tmpPath)
	case archiveFormatTarGz:
		stripPrefix, err = inspectTarGzWorld(ctx, tmpPath)
	}
	if err != nil {
		return nil, err
	}

	// Pass 2: extract world contents into a staging directory inside instDir.
	stagingDir := filepath.Join(instDir, fmt.Sprintf(".world-import-%d", time.Now().UnixNano()))
	if err := os.MkdirAll(stagingDir, 0o750); err != nil {
		return nil, fmt.Errorf("create staging directory: %w", err)
	}
	cleanupStaging := true
	defer func() {
		if cleanupStaging {
			_ = os.RemoveAll(stagingDir)
		}
	}()

	var filesExtracted int
	var sizeBytes int64
	switch format {
	case archiveFormatZip:
		filesExtracted, sizeBytes, err = extractZipWorld(ctx, tmpPath, stagingDir, stripPrefix)
	case archiveFormatTarGz:
		filesExtracted, sizeBytes, err = extractTarGzWorld(ctx, tmpPath, stagingDir, stripPrefix)
	}
	if err != nil {
		return nil, err
	}

	// Optional safety backup of the existing instance before replacing the world directory.
	worldDir := filepath.Join(instDir, levelName)
	_, worldStatErr := os.Stat(worldDir)
	worldExists := worldStatErr == nil
	if worldStatErr != nil && !os.IsNotExist(worldStatErr) {
		return nil, fmt.Errorf("stat existing world directory: %w", worldStatErr)
	}

	var backupCreated bool
	var backupFilename string
	if createBackup && worldExists {
		bak, bakErr := m.CreateBackup(ctx, instanceID)
		if bakErr != nil {
			return nil, fmt.Errorf("create pre-import backup: %w", bakErr)
		}
		backupCreated = true
		backupFilename = bak.Filename
	}

	// Re-check instance state immediately before swapping to prevent races.
	if m.isInstanceActive(instanceID) {
		return nil, ErrBackupRunning
	}

	// Atomically swap the world directory, rolling back if the rename fails.
	if worldExists {
		oldDir := filepath.Join(instDir, fmt.Sprintf(".world-old-%d", time.Now().UnixNano()))
		if err := os.Rename(worldDir, oldDir); err != nil {
			return nil, fmt.Errorf("move existing world aside: %w", err)
		}
		if err := os.Rename(stagingDir, worldDir); err != nil {
			_ = os.Rename(oldDir, worldDir)
			return nil, fmt.Errorf("activate imported world: %w", err)
		}
		cleanupStaging = false
		_ = os.RemoveAll(oldDir)
	} else {
		if err := os.Rename(stagingDir, worldDir); err != nil {
			return nil, fmt.Errorf("activate imported world: %w", err)
		}
		cleanupStaging = false
	}

	return &WorldImportResult{
		Imported:       true,
		LevelName:      levelName,
		FilesExtracted: filesExtracted,
		SizeBytes:      sizeBytes,
		BackupCreated:  backupCreated,
		BackupFilename: backupFilename,
	}, nil
}

func detectWorldArchiveFormat(filename string) (archiveFormat, error) {
	lower := strings.ToLower(strings.TrimSpace(filepath.Base(filename)))
	switch {
	case strings.HasSuffix(lower, ".zip"):
		return archiveFormatZip, nil
	case strings.HasSuffix(lower, ".tar.gz"), strings.HasSuffix(lower, ".tgz"):
		return archiveFormatTarGz, nil
	default:
		return "", invalidWorldArchive("Unsupported archive format. Please upload a .zip, .tar.gz, or .tgz file")
	}
}

func resolveInstanceLevelName(instDir string) (string, error) {
	props, err := minecraft.ReadProperties(filepath.Join(instDir, "server.properties"))
	if err != nil {
		return "", fmt.Errorf("read server.properties: %w", err)
	}

	levelName := strings.TrimSpace(props["level-name"])
	if levelName == "" {
		levelName = "world"
	}

	if levelName == "." ||
		levelName == ".." ||
		strings.ContainsAny(levelName, "/\\\x00") ||
		strings.Contains(levelName, "..") ||
		filepath.Base(levelName) != levelName {
		return "", fmt.Errorf("%w: unsafe level-name %q in server.properties", ErrPathTraversal, levelName)
	}

	// Ensure resolved world path stays strictly within instDir.
	absInst, err := filepath.Abs(instDir)
	if err != nil {
		return "", fmt.Errorf("resolve instance dir: %w", err)
	}
	absWorld := filepath.Join(absInst, levelName)
	rel, err := filepath.Rel(absInst, absWorld)
	if err != nil || strings.HasPrefix(rel, "..") || filepath.IsAbs(rel) {
		return "", fmt.Errorf("%w: unsafe level-name %q", ErrPathTraversal, levelName)
	}

	return levelName, nil
}

// normalizeArchiveEntry validates an archive entry path against traversal, absolute paths,
// Windows drive letters, backslashes, and null bytes, and returns a clean slash-separated
// relative path (or "" for root "." entries).
func normalizeArchiveEntry(rawName string) (string, error) {
	if strings.ContainsRune(rawName, 0) {
		return "", fmt.Errorf("%w: null byte in entry %q", ErrPathTraversal, rawName)
	}
	if strings.Contains(rawName, `\`) {
		return "", fmt.Errorf("%w: backslash in entry %q", ErrPathTraversal, rawName)
	}
	if strings.HasPrefix(rawName, "/") {
		return "", fmt.Errorf("%w: absolute path %q", ErrPathTraversal, rawName)
	}
	if len(rawName) >= 2 && rawName[1] == ':' {
		return "", fmt.Errorf("%w: drive-letter path %q", ErrPathTraversal, rawName)
	}

	for _, seg := range strings.Split(rawName, "/") {
		if seg == ".." {
			return "", fmt.Errorf("%w: %q", ErrPathTraversal, rawName)
		}
	}

	trimmed := rawName
	for strings.HasPrefix(trimmed, "./") {
		trimmed = strings.TrimPrefix(trimmed, "./")
	}
	trimmed = strings.TrimSuffix(trimmed, "/")
	if trimmed == "" || trimmed == "." {
		return "", nil
	}

	cleaned := path.Clean(trimmed)
	if cleaned == "." || cleaned == "" {
		return "", nil
	}
	if cleaned == ".." || strings.HasPrefix(cleaned, "../") || strings.HasPrefix(cleaned, "/") {
		return "", fmt.Errorf("%w: %q", ErrPathTraversal, rawName)
	}
	return cleaned, nil
}

func shouldIgnoreWorldEntry(cleanSlash string) bool {
	if cleanSlash == "" {
		return true
	}
	if cleanSlash == "__MACOSX" || strings.HasPrefix(cleanSlash, "__MACOSX/") {
		return true
	}
	if path.Base(cleanSlash) == ".DS_Store" {
		return true
	}
	return false
}

func validateZipEntryMode(f *zip.File) error {
	mode := f.Mode()
	if mode&os.ModeSymlink != 0 {
		return fmt.Errorf("%w: symlink entry %q is not allowed", ErrPathTraversal, f.Name)
	}
	if mode&(os.ModeDevice|os.ModeCharDevice|os.ModeNamedPipe|os.ModeSocket) != 0 {
		return fmt.Errorf("%w: special file entry %q is not allowed", ErrPathTraversal, f.Name)
	}
	return nil
}

func validateTarEntryType(hdr *tar.Header) error {
	switch hdr.Typeflag {
	case tar.TypeDir, tar.TypeReg, tar.TypeRegA:
		return nil
	default:
		return fmt.Errorf("%w: unsupported entry type %q for %q", ErrPathTraversal, hdr.Typeflag, hdr.Name)
	}
}

type levelDatLocator struct {
	foundRoot   bool
	foundNested bool
	nestedPref  string
}

func (l *levelDatLocator) observe(cleanSlash string, isDir bool) {
	if isDir || shouldIgnoreWorldEntry(cleanSlash) {
		return
	}
	if cleanSlash == "level.dat" {
		l.foundRoot = true
		return
	}
	if !l.foundNested && strings.Count(cleanSlash, "/") == 1 && strings.HasSuffix(cleanSlash, "/level.dat") {
		idx := strings.IndexByte(cleanSlash, '/')
		l.foundNested = true
		l.nestedPref = cleanSlash[:idx+1]
	}
}

func (l *levelDatLocator) stripPrefix() (string, error) {
	if l.foundRoot {
		return "", nil
	}
	if l.foundNested {
		return l.nestedPref, nil
	}
	return "", invalidWorldArchive("Archive does not contain a valid Minecraft world (missing level.dat)")
}

func inspectZipWorld(ctx context.Context, archivePath string) (string, error) {
	zr, err := zip.OpenReader(archivePath)
	if err != nil {
		return "", invalidWorldArchive(fmt.Sprintf("Invalid or corrupted ZIP archive: %v", err))
	}
	defer zr.Close()

	var loc levelDatLocator
	for _, f := range zr.File {
		if err := ctx.Err(); err != nil {
			return "", err
		}
		if err := validateZipEntryMode(f); err != nil {
			return "", err
		}
		cleanSlash, err := normalizeArchiveEntry(f.Name)
		if err != nil {
			return "", err
		}
		loc.observe(cleanSlash, f.FileInfo().IsDir())
	}

	return loc.stripPrefix()
}

func inspectTarGzWorld(ctx context.Context, archivePath string) (string, error) {
	f, err := os.Open(archivePath)
	if err != nil {
		return "", fmt.Errorf("open temp tar.gz archive: %w", err)
	}
	defer f.Close()

	gr, err := gzip.NewReader(f)
	if err != nil {
		return "", invalidWorldArchive(fmt.Sprintf("Invalid or corrupted gzip archive: %v", err))
	}
	defer gr.Close()

	tr := tar.NewReader(gr)
	var loc levelDatLocator
	for {
		if err := ctx.Err(); err != nil {
			return "", err
		}
		hdr, err := tr.Next()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			return "", invalidWorldArchive(fmt.Sprintf("Invalid or corrupted tar archive: %v", err))
		}
		if err := validateTarEntryType(hdr); err != nil {
			return "", err
		}
		cleanSlash, err := normalizeArchiveEntry(hdr.Name)
		if err != nil {
			return "", err
		}
		loc.observe(cleanSlash, hdr.Typeflag == tar.TypeDir)
	}

	return loc.stripPrefix()
}

func extractZipWorld(ctx context.Context, archivePath, stagingDir, stripPrefix string) (int, int64, error) {
	cleanStaging, err := filepath.Abs(stagingDir)
	if err != nil {
		return 0, 0, fmt.Errorf("resolve staging dir: %w", err)
	}

	zr, err := zip.OpenReader(archivePath)
	if err != nil {
		return 0, 0, invalidWorldArchive(fmt.Sprintf("Invalid or corrupted ZIP archive: %v", err))
	}
	defer zr.Close()

	var filesExtracted int
	var totalBytes int64

	for _, f := range zr.File {
		if err := ctx.Err(); err != nil {
			return 0, 0, err
		}
		if err := validateZipEntryMode(f); err != nil {
			return 0, 0, err
		}
		cleanSlash, err := normalizeArchiveEntry(f.Name)
		if err != nil {
			return 0, 0, err
		}
		if shouldIgnoreWorldEntry(cleanSlash) {
			continue
		}

		rel, ok := trimWorldPrefix(cleanSlash, stripPrefix)
		if !ok || rel == "" {
			continue
		}

		targetPath, err := safeJoin(cleanStaging, rel)
		if err != nil {
			return 0, 0, err
		}

		if f.FileInfo().IsDir() {
			if err := os.MkdirAll(targetPath, 0o750); err != nil {
				return 0, 0, fmt.Errorf("create directory %q: %w", targetPath, err)
			}
			continue
		}

		filesExtracted++
		if filesExtracted > MaxWorldFiles {
			return 0, 0, invalidWorldArchive(fmt.Sprintf("World archive exceeds maximum allowed file count (%d)", MaxWorldFiles))
		}

		rc, err := f.Open()
		if err != nil {
			return 0, 0, fmt.Errorf("open zip entry %q: %w", f.Name, err)
		}
		n, extractErr := writeExtractedFile(targetPath, rc, MaxWorldExtractBytes-totalBytes)
		closeErr := rc.Close()
		if extractErr != nil {
			return 0, 0, extractErr
		}
		if closeErr != nil {
			return 0, 0, fmt.Errorf("close zip entry %q: %w", f.Name, closeErr)
		}
		totalBytes += n
	}

	return filesExtracted, totalBytes, nil
}

func extractTarGzWorld(ctx context.Context, archivePath, stagingDir, stripPrefix string) (int, int64, error) {
	cleanStaging, err := filepath.Abs(stagingDir)
	if err != nil {
		return 0, 0, fmt.Errorf("resolve staging dir: %w", err)
	}

	f, err := os.Open(archivePath)
	if err != nil {
		return 0, 0, fmt.Errorf("open temp tar.gz archive: %w", err)
	}
	defer f.Close()

	gr, err := gzip.NewReader(f)
	if err != nil {
		return 0, 0, invalidWorldArchive(fmt.Sprintf("Invalid or corrupted gzip archive: %v", err))
	}
	defer gr.Close()

	tr := tar.NewReader(gr)
	var filesExtracted int
	var totalBytes int64

	for {
		if err := ctx.Err(); err != nil {
			return 0, 0, err
		}
		hdr, err := tr.Next()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			return 0, 0, invalidWorldArchive(fmt.Sprintf("Invalid or corrupted tar archive: %v", err))
		}
		if err := validateTarEntryType(hdr); err != nil {
			return 0, 0, err
		}
		cleanSlash, err := normalizeArchiveEntry(hdr.Name)
		if err != nil {
			return 0, 0, err
		}
		if shouldIgnoreWorldEntry(cleanSlash) {
			continue
		}

		rel, ok := trimWorldPrefix(cleanSlash, stripPrefix)
		if !ok || rel == "" {
			continue
		}

		targetPath, err := safeJoin(cleanStaging, rel)
		if err != nil {
			return 0, 0, err
		}

		if hdr.Typeflag == tar.TypeDir {
			if err := os.MkdirAll(targetPath, 0o750); err != nil {
				return 0, 0, fmt.Errorf("create directory %q: %w", targetPath, err)
			}
			continue
		}

		filesExtracted++
		if filesExtracted > MaxWorldFiles {
			return 0, 0, invalidWorldArchive(fmt.Sprintf("World archive exceeds maximum allowed file count (%d)", MaxWorldFiles))
		}

		n, extractErr := writeExtractedFile(targetPath, tr, MaxWorldExtractBytes-totalBytes)
		if extractErr != nil {
			return 0, 0, extractErr
		}
		totalBytes += n
	}

	return filesExtracted, totalBytes, nil
}

func trimWorldPrefix(cleanSlash, stripPrefix string) (string, bool) {
	if stripPrefix == "" {
		return cleanSlash, true
	}
	if cleanSlash == strings.TrimSuffix(stripPrefix, "/") {
		return "", true
	}
	if !strings.HasPrefix(cleanSlash, stripPrefix) {
		return "", false
	}
	return strings.TrimPrefix(cleanSlash, stripPrefix), true
}

func writeExtractedFile(targetPath string, src io.Reader, remainingBytes int64) (int64, error) {
	if remainingBytes < 0 {
		return 0, invalidWorldArchive("World archive exceeds maximum allowed extracted size (8 GiB)")
	}
	if err := os.MkdirAll(filepath.Dir(targetPath), 0o750); err != nil {
		return 0, fmt.Errorf("create parent directory: %w", err)
	}

	dst, err := os.OpenFile(targetPath, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o640)
	if err != nil {
		return 0, fmt.Errorf("create file %q: %w", targetPath, err)
	}

	n, copyErr := io.Copy(dst, io.LimitReader(src, remainingBytes+1))
	closeErr := dst.Close()
	if copyErr != nil {
		return 0, fmt.Errorf("extract file %q: %w", targetPath, copyErr)
	}
	if closeErr != nil {
		return 0, fmt.Errorf("close file %q: %w", targetPath, closeErr)
	}
	if n > remainingBytes {
		return 0, invalidWorldArchive("World archive exceeds maximum allowed extracted size (8 GiB)")
	}
	return n, nil
}
