package backups

import (
	"archive/tar"
	"compress/gzip"
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/patrickwahler/redberry/internal/instances"
	"github.com/patrickwahler/redberry/internal/store"
)

var (
	ErrPathTraversal = errors.New("archive contains unsafe path traversal entry")
	ErrBackupRunning = errors.New("cannot restore backup while instance is running")
)

// BackupTarget abstracts backup archive storage so local disk, S3, or SFTP
// backends can be plugged in without changing backup orchestration logic.
type BackupTarget interface {
	Save(ctx context.Context, instanceID, filename string, r io.Reader) (int64, error)
	Open(ctx context.Context, instanceID, filename string) (io.ReadCloser, error)
	Delete(ctx context.Context, instanceID, filename string) error
}

// LocalTarget stores compressed backup archives on the local filesystem
// under <baseDir>/<instanceID>/<filename>.
type LocalTarget struct {
	baseDir string
}

// NewLocalTarget creates a LocalTarget rooted at baseDir.
func NewLocalTarget(baseDir string) *LocalTarget {
	return &LocalTarget{baseDir: filepath.Clean(baseDir)}
}

func (l *LocalTarget) safePath(instanceID, filename string) (string, error) {
	if err := instances.ValidateID(instanceID); err != nil {
		return "", err
	}
	if filename == "" || strings.ContainsAny(filename, `/\`) || strings.Contains(filename, "..") {
		return "", ErrPathTraversal
	}
	full := filepath.Join(l.baseDir, instanceID, filename)
	rel, err := filepath.Rel(l.baseDir, full)
	if err != nil || strings.HasPrefix(rel, "..") || filepath.IsAbs(rel) {
		return "", ErrPathTraversal
	}
	return full, nil
}

// Save atomically writes a backup archive stream to disk and returns its size in bytes.
func (l *LocalTarget) Save(_ context.Context, instanceID, filename string, r io.Reader) (int64, error) {
	destPath, err := l.safePath(instanceID, filename)
	if err != nil {
		return 0, err
	}
	dir := filepath.Dir(destPath)
	if err := os.MkdirAll(dir, 0o750); err != nil {
		return 0, fmt.Errorf("create backup directory: %w", err)
	}

	tmp, err := os.CreateTemp(dir, ".redberry-bak-*.tmp")
	if err != nil {
		return 0, fmt.Errorf("create temp backup file: %w", err)
	}
	tmpPath := tmp.Name()
	cleanup := true
	defer func() {
		_ = tmp.Close()
		if cleanup {
			_ = os.Remove(tmpPath)
		}
	}()

	n, err := io.Copy(tmp, r)
	if err != nil {
		return 0, fmt.Errorf("write backup archive: %w", err)
	}
	if err := tmp.Sync(); err != nil {
		return 0, fmt.Errorf("sync backup archive: %w", err)
	}
	if err := tmp.Close(); err != nil {
		return 0, fmt.Errorf("close backup archive: %w", err)
	}
	if err := os.Chmod(tmpPath, 0o640); err != nil {
		return 0, fmt.Errorf("chmod backup archive: %w", err)
	}
	if err := os.Rename(tmpPath, destPath); err != nil {
		return 0, fmt.Errorf("commit backup archive: %w", err)
	}
	cleanup = false
	return n, nil
}

// Open opens a stored backup archive for reading.
func (l *LocalTarget) Open(_ context.Context, instanceID, filename string) (io.ReadCloser, error) {
	full, err := l.safePath(instanceID, filename)
	if err != nil {
		return nil, err
	}
	return os.Open(full)
}

// Delete removes a backup archive from disk.
func (l *LocalTarget) Delete(_ context.Context, instanceID, filename string) error {
	full, err := l.safePath(instanceID, filename)
	if err != nil {
		return err
	}
	err = os.Remove(full)
	if os.IsNotExist(err) {
		return nil
	}
	return err
}

// Manager coordinates creating, listing, restoring, and deleting instance backups.
type Manager struct {
	store        *store.Store
	instances    *instances.Manager
	target       BackupTarget
	isActiveHook func(string) bool
}

func (m *Manager) isInstanceActive(instanceID string) bool {
	if m.isActiveHook != nil {
		return m.isActiveHook(instanceID)
	}
	return m.instances.IsActive(instanceID)
}

// NewManager creates a Backup Manager.
func NewManager(st *store.Store, instMgr *instances.Manager, target BackupTarget) *Manager {
	return &Manager{
		store:     st,
		instances: instMgr,
		target:    target,
	}
}

// CreateBackup archives the instance directory as a .tar.gz and stores it via BackupTarget.
func (m *Manager) CreateBackup(ctx context.Context, instanceID string) (*store.Backup, error) {
	if _, err := m.store.GetInstance(ctx, instanceID); err != nil {
		return nil, err
	}
	instDir, err := m.instances.InstanceDir(instanceID)
	if err != nil {
		return nil, err
	}

	now := time.Now().UTC()
	id := newBackupID(now)
	filename := fmt.Sprintf("%s-%s.tar.gz", instanceID, now.Format("20060102-150405"))

	pr, pw := io.Pipe()
	go func() {
		err := archiveDirectory(instDir, pw)
		_ = pw.CloseWithError(err)
	}()

	size, err := m.target.Save(ctx, instanceID, filename, pr)
	_ = pr.Close()
	if err != nil {
		return nil, fmt.Errorf("save backup: %w", err)
	}

	bak := &store.Backup{
		ID:         id,
		InstanceID: instanceID,
		Filename:   filename,
		SizeBytes:  size,
		CreatedAt:  now,
	}
	if err := m.store.CreateBackup(ctx, bak); err != nil {
		_ = m.target.Delete(ctx, instanceID, filename)
		return nil, err
	}

	return bak, nil
}

// ListBackups returns all backups for an instance, newest first.
func (m *Manager) ListBackups(ctx context.Context, instanceID string) ([]store.Backup, error) {
	if _, err := m.store.GetInstance(ctx, instanceID); err != nil {
		return nil, err
	}
	return m.store.ListBackups(ctx, instanceID)
}

// RestoreBackup extracts a backup archive into the instance directory.
// It refuses to run while the instance is active and strictly blocks tar path traversal.
func (m *Manager) RestoreBackup(ctx context.Context, instanceID, backupID string) error {
	if _, err := m.store.GetInstance(ctx, instanceID); err != nil {
		return err
	}
	if m.isInstanceActive(instanceID) {
		return ErrBackupRunning
	}

	bak, err := m.findBackup(ctx, instanceID, backupID)
	if err != nil {
		return err
	}

	instDir, err := m.instances.InstanceDir(instanceID)
	if err != nil {
		return err
	}

	rc, err := m.target.Open(ctx, instanceID, bak.Filename)
	if err != nil {
		return fmt.Errorf("open backup archive: %w", err)
	}
	defer rc.Close()

	return ExtractTarGzSafely(rc, instDir)
}

// DeleteBackup removes both the stored archive and its database record.
func (m *Manager) DeleteBackup(ctx context.Context, instanceID, backupID string) error {
	bak, err := m.findBackup(ctx, instanceID, backupID)
	if err != nil {
		return err
	}
	if err := m.target.Delete(ctx, instanceID, bak.Filename); err != nil {
		return fmt.Errorf("delete backup file: %w", err)
	}
	return m.store.DeleteBackup(ctx, bak.ID)
}

func (m *Manager) findBackup(ctx context.Context, instanceID, backupID string) (*store.Backup, error) {
	list, err := m.store.ListBackups(ctx, instanceID)
	if err != nil {
		return nil, err
	}
	for i := range list {
		if list[i].ID == backupID {
			return &list[i], nil
		}
	}
	return nil, store.ErrNotFound
}

func archiveDirectory(srcDir string, dst io.Writer) error {
	gw := gzip.NewWriter(dst)
	tw := tar.NewWriter(gw)

	err := filepath.Walk(srcDir, func(path string, info os.FileInfo, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if path == srcDir {
			return nil
		}
		// Skip temporary/staging files and symlinks for safety.
		name := info.Name()
		if strings.HasPrefix(name, ".redberry-") ||
			strings.HasPrefix(name, ".world-import-") ||
			strings.HasPrefix(name, ".world-old-") ||
			info.Mode()&os.ModeSymlink != 0 {
			if info.IsDir() {
				return filepath.SkipDir
			}
			return nil
		}

		rel, err := filepath.Rel(srcDir, path)
		if err != nil {
			return err
		}
		relSlash := filepath.ToSlash(rel)

		hdr, err := tar.FileInfoHeader(info, "")
		if err != nil {
			return err
		}
		hdr.Name = relSlash

		if err := tw.WriteHeader(hdr); err != nil {
			return err
		}
		if !info.Mode().IsRegular() {
			return nil
		}

		f, err := os.Open(path)
		if err != nil {
			return err
		}
		_, copyErr := io.Copy(tw, f)
		closeErr := f.Close()
		if copyErr != nil {
			return copyErr
		}
		return closeErr
	})
	if err != nil {
		_ = tw.Close()
		_ = gw.Close()
		return err
	}
	if err := tw.Close(); err != nil {
		_ = gw.Close()
		return err
	}
	return gw.Close()
}

// ExtractTarGzSafely extracts a .tar.gz archive into destDir while blocking
// ZipSlip / path traversal, absolute paths, and symlink/hardlink escapes.
func ExtractTarGzSafely(r io.Reader, destDir string) error {
	cleanDest, err := filepath.Abs(destDir)
	if err != nil {
		return fmt.Errorf("resolve destination dir: %w", err)
	}
	if err := os.MkdirAll(cleanDest, 0o750); err != nil {
		return fmt.Errorf("create destination dir: %w", err)
	}

	gr, err := gzip.NewReader(r)
	if err != nil {
		return fmt.Errorf("open gzip stream: %w", err)
	}
	defer gr.Close()

	const maxExtractedBytes int64 = 16 << 30 // 16 GiB safety cap against decompression bombs
	var totalExtracted int64

	tr := tar.NewReader(gr)
	for {
		hdr, err := tr.Next()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			return fmt.Errorf("read tar header: %w", err)
		}

		// Reject symlinks, hardlinks, and device nodes.
		if hdr.Typeflag != tar.TypeDir && hdr.Typeflag != tar.TypeReg {
			return fmt.Errorf("%w: unsupported entry type %q for %q", ErrPathTraversal, hdr.Typeflag, hdr.Name)
		}

		targetPath, err := safeJoin(cleanDest, hdr.Name)
		if err != nil {
			return err
		}

		switch hdr.Typeflag {
		case tar.TypeDir:
			if err := os.MkdirAll(targetPath, 0o750); err != nil {
				return fmt.Errorf("create dir %q: %w", targetPath, err)
			}
		case tar.TypeReg:
			if err := os.MkdirAll(filepath.Dir(targetPath), 0o750); err != nil {
				return fmt.Errorf("create parent dir: %w", err)
			}
			f, err := os.OpenFile(targetPath, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o640)
			if err != nil {
				return fmt.Errorf("create file %q: %w", targetPath, err)
			}
			remaining := maxExtractedBytes - totalExtracted
			if remaining < 0 {
				_ = f.Close()
				return fmt.Errorf("backup archive exceeds maximum allowed extracted size (%d bytes)", maxExtractedBytes)
			}
			n, err := io.Copy(f, io.LimitReader(tr, remaining+1))
			if err != nil {
				_ = f.Close()
				return fmt.Errorf("extract file %q: %w", targetPath, err)
			}
			totalExtracted += n
			if totalExtracted > maxExtractedBytes {
				_ = f.Close()
				return fmt.Errorf("backup archive exceeds maximum allowed extracted size (%d bytes)", maxExtractedBytes)
			}
			if err := f.Close(); err != nil {
				return fmt.Errorf("close file %q: %w", targetPath, err)
			}
		}
	}

	return nil
}

func safeJoin(destDir, entryName string) (string, error) {
	if entryName == "" || strings.HasPrefix(entryName, "/") || strings.HasPrefix(entryName, `\`) {
		return "", fmt.Errorf("%w: %q", ErrPathTraversal, entryName)
	}
	// Reject Windows drive letters or backslashes in tar paths.
	if strings.Contains(entryName, `\`) || (len(entryName) >= 2 && entryName[1] == ':') {
		return "", fmt.Errorf("%w: %q", ErrPathTraversal, entryName)
	}
	cleaned := filepath.Clean(filepath.FromSlash(entryName))
	if cleaned == "." || cleaned == ".." || strings.HasPrefix(cleaned, ".."+string(os.PathSeparator)) {
		return "", fmt.Errorf("%w: %q", ErrPathTraversal, entryName)
	}

	full := filepath.Join(destDir, cleaned)
	rel, err := filepath.Rel(destDir, full)
	if err != nil || strings.HasPrefix(rel, "..") || filepath.IsAbs(rel) {
		return "", fmt.Errorf("%w: %q", ErrPathTraversal, entryName)
	}
	return full, nil
}

func newBackupID(now time.Time) string {
	b := make([]byte, 4)
	_, _ = rand.Read(b)
	return fmt.Sprintf("bak-%s-%s", now.Format("20060102150405"), hex.EncodeToString(b))
}
