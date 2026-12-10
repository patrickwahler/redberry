package backups

import (
	"archive/tar"
	"bytes"
	"compress/gzip"
	"context"
	"errors"
	"os"
	"path/filepath"
	"testing"

	"github.com/patrickwahler/redberry/internal/instances"
	"github.com/patrickwahler/redberry/internal/ramguard"
	"github.com/patrickwahler/redberry/internal/store"
	"github.com/patrickwahler/redberry/internal/versions"
)

type stubMem struct{}

func (stubMem) MemorySnapshot(context.Context) (uint64, uint64, error) { return 4096, 3072, nil }

func TestBackupCreateRestoreAndDelete(t *testing.T) {
	ctx := context.Background()
	tmp := t.TempDir()

	st, err := store.Open(filepath.Join(tmp, "test.db"))
	if err != nil {
		t.Fatalf("store.Open: %v", err)
	}
	defer st.Close()

	instDir := filepath.Join(tmp, "instances")
	bakDir := filepath.Join(tmp, "backups")
	instMgr := instances.NewManager(instDir, st, ramguard.New(stubMem{}, nil), versions.NewProvider(), nil)
	mgr := NewManager(st, instMgr, NewLocalTarget(bakDir))

	// Seed an instance directly in store + filesystem.
	if err := st.CreateInstance(ctx, &store.Instance{
		ID: "world-1", Name: "World One", Engine: "paper", MCVersion: "1.21.4",
		Port: 25565, RAMMB: 1024, EULAAccepted: true,
	}); err != nil {
		t.Fatalf("CreateInstance: %v", err)
	}
	worldDir := filepath.Join(instDir, "world-1", "world")
	if err := os.MkdirAll(worldDir, 0o750); err != nil {
		t.Fatalf("MkdirAll: %v", err)
	}
	levelDat := filepath.Join(worldDir, "level.dat")
	if err := os.WriteFile(levelDat, []byte("original-world-state"), 0o640); err != nil {
		t.Fatalf("WriteFile: %v", err)
	}

	// Create backup
	bak, err := mgr.CreateBackup(ctx, "world-1")
	if err != nil {
		t.Fatalf("CreateBackup() error: %v", err)
	}
	if bak.SizeBytes <= 0 {
		t.Fatalf("expected positive backup size, got %d", bak.SizeBytes)
	}

	// Mutate world data
	if err := os.WriteFile(levelDat, []byte("corrupted-state"), 0o640); err != nil {
		t.Fatalf("WriteFile mutate: %v", err)
	}

	// Restore backup
	if err := mgr.RestoreBackup(ctx, "world-1", bak.ID); err != nil {
		t.Fatalf("RestoreBackup() error: %v", err)
	}

	restored, err := os.ReadFile(levelDat)
	if err != nil || string(restored) != "original-world-state" {
		t.Fatalf("expected restored content, got %q (err=%v)", string(restored), err)
	}

	// Delete backup
	if err := mgr.DeleteBackup(ctx, "world-1", bak.ID); err != nil {
		t.Fatalf("DeleteBackup() error: %v", err)
	}
	list, err := mgr.ListBackups(ctx, "world-1")
	if err != nil || len(list) != 0 {
		t.Fatalf("expected 0 backups after delete, got %d (err=%v)", len(list), err)
	}
}

func TestExtractTarGzSafelyBlocksTraversalAndSymlinks(t *testing.T) {
	maliciousEntries := []struct {
		name     string
		hdrName  string
		typeflag byte
	}{
		{"parent traversal", "../evil.txt", tar.TypeReg},
		{"nested traversal", "world/../../evil.txt", tar.TypeReg},
		{"absolute path", "/etc/passwd", tar.TypeReg},
		{"backslash traversal", `..\evil.txt`, tar.TypeReg},
		{"symlink escape", "world/link", tar.TypeSymlink},
	}

	for _, tc := range maliciousEntries {
		t.Run(tc.name, func(t *testing.T) {
			var buf bytes.Buffer
			gw := gzip.NewWriter(&buf)
			tw := tar.NewWriter(gw)
			hdr := &tar.Header{
				Name:     tc.hdrName,
				Typeflag: tc.typeflag,
				Mode:     0o644,
				Size:     int64(len("pwned")),
			}
			if tc.typeflag == tar.TypeSymlink {
				hdr.Size = 0
				hdr.Linkname = "/etc/passwd"
			}
			if err := tw.WriteHeader(hdr); err != nil {
				t.Fatalf("WriteHeader: %v", err)
			}
			if tc.typeflag == tar.TypeReg {
				_, _ = tw.Write([]byte("pwned"))
			}
			_ = tw.Close()
			_ = gw.Close()

			dest := filepath.Join(t.TempDir(), "extract")
			err := ExtractTarGzSafely(&buf, dest)
			if !errors.Is(err, ErrPathTraversal) {
				t.Fatalf("expected ErrPathTraversal for %q, got %v", tc.hdrName, err)
			}
		})
	}
}
