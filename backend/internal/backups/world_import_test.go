package backups

import (
	"archive/tar"
	"archive/zip"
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

func setupWorldImportTest(t *testing.T, instanceID string) (*Manager, string) {
	t.Helper()
	ctx := context.Background()
	tmp := t.TempDir()

	st, err := store.Open(filepath.Join(tmp, "test.db"))
	if err != nil {
		t.Fatalf("store.Open: %v", err)
	}
	t.Cleanup(func() { _ = st.Close() })

	instRoot := filepath.Join(tmp, "instances")
	bakRoot := filepath.Join(tmp, "backups")
	instMgr := instances.NewManager(instRoot, st, ramguard.New(stubMem{}, nil), versions.NewProvider(), nil)
	mgr := NewManager(st, instMgr, NewLocalTarget(bakRoot))

	if err := st.CreateInstance(ctx, &store.Instance{
		ID: instanceID, Name: "Test World Server", Engine: "paper", MCVersion: "1.21.4",
		Port: 25565, RAMMB: 1024, EULAAccepted: true,
	}); err != nil {
		t.Fatalf("CreateInstance: %v", err)
	}

	instDir := filepath.Join(instRoot, instanceID)
	if err := os.MkdirAll(instDir, 0o750); err != nil {
		t.Fatalf("MkdirAll: %v", err)
	}
	return mgr, instDir
}

type archiveEntry struct {
	name     string
	content  string
	isDir    bool
	isSym    bool
	linkName string
}

func buildTestZip(t *testing.T, entries []archiveEntry) *bytes.Buffer {
	t.Helper()
	var buf bytes.Buffer
	zw := zip.NewWriter(&buf)
	for _, e := range entries {
		hdr := &zip.FileHeader{
			Name:   e.name,
			Method: zip.Deflate,
		}
		if e.isDir {
			hdr.SetMode(os.ModeDir | 0o755)
		} else if e.isSym {
			hdr.SetMode(os.ModeSymlink | 0o777)
		} else {
			hdr.SetMode(0o644)
		}
		w, err := zw.CreateHeader(hdr)
		if err != nil {
			t.Fatalf("zip CreateHeader(%q): %v", e.name, err)
		}
		if !e.isDir {
			if _, err := w.Write([]byte(e.content)); err != nil {
				t.Fatalf("zip Write(%q): %v", e.name, err)
			}
		}
	}
	if err := zw.Close(); err != nil {
		t.Fatalf("zip Close: %v", err)
	}
	return &buf
}

func buildTestTarGz(t *testing.T, entries []archiveEntry) *bytes.Buffer {
	t.Helper()
	var buf bytes.Buffer
	gw := gzip.NewWriter(&buf)
	tw := tar.NewWriter(gw)
	for _, e := range entries {
		hdr := &tar.Header{
			Name: e.name,
			Mode: 0o644,
		}
		switch {
		case e.isDir:
			hdr.Typeflag = tar.TypeDir
			hdr.Mode = 0o755
		case e.isSym:
			hdr.Typeflag = tar.TypeSymlink
			hdr.Linkname = e.linkName
		default:
			hdr.Typeflag = tar.TypeReg
			hdr.Size = int64(len(e.content))
		}
		if err := tw.WriteHeader(hdr); err != nil {
			t.Fatalf("tar WriteHeader(%q): %v", e.name, err)
		}
		if hdr.Typeflag == tar.TypeReg {
			if _, err := tw.Write([]byte(e.content)); err != nil {
				t.Fatalf("tar Write(%q): %v", e.name, err)
			}
		}
	}
	if err := tw.Close(); err != nil {
		t.Fatalf("tar Close: %v", err)
	}
	if err := gw.Close(); err != nil {
		t.Fatalf("gzip Close: %v", err)
	}
	return &buf
}

func TestImportWorldFlatZip(t *testing.T) {
	mgr, instDir := setupWorldImportTest(t, "flat-zip")
	archive := buildTestZip(t, []archiveEntry{
		{name: "level.dat", content: "nbt-level-data"},
		{name: "region/", isDir: true},
		{name: "region/r.0.0.mca", content: "chunk-data-00"},
	})

	res, err := mgr.ImportWorld(context.Background(), "flat-zip", "my-world.zip", archive, true)
	if err != nil {
		t.Fatalf("ImportWorld() error: %v", err)
	}
	if !res.Imported || res.LevelName != "world" {
		t.Fatalf("unexpected result: %+v", res)
	}
	if res.FilesExtracted != 2 {
		t.Fatalf("expected 2 extracted files, got %d", res.FilesExtracted)
	}
	if res.BackupCreated {
		t.Fatalf("expected BackupCreated=false when no existing world directory existed")
	}

	got, err := os.ReadFile(filepath.Join(instDir, "world", "level.dat"))
	if err != nil || string(got) != "nbt-level-data" {
		t.Fatalf("unexpected level.dat: %q (err=%v)", string(got), err)
	}
	gotChunk, err := os.ReadFile(filepath.Join(instDir, "world", "region", "r.0.0.mca"))
	if err != nil || string(gotChunk) != "chunk-data-00" {
		t.Fatalf("unexpected region file: %q (err=%v)", string(gotChunk), err)
	}
}

func TestImportWorldNestedZipIgnoresMacOSArtifacts(t *testing.T) {
	mgr, instDir := setupWorldImportTest(t, "nested-zip")
	archive := buildTestZip(t, []archiveEntry{
		{name: "__MACOSX/", isDir: true},
		{name: "__MACOSX/MyWorld/._level.dat", content: "apple-double"},
		{name: ".DS_Store", content: "junk"},
		{name: "MyWorld/", isDir: true},
		{name: "MyWorld/.DS_Store", content: "junk-nested"},
		{name: "MyWorld/level.dat", content: "nested-level-data"},
		{name: "MyWorld/data/raids.dat", content: "raids-data"},
	})

	res, err := mgr.ImportWorld(context.Background(), "nested-zip", "MyWorld.ZIP", archive, false)
	if err != nil {
		t.Fatalf("ImportWorld() error: %v", err)
	}
	if !res.Imported || res.FilesExtracted != 2 {
		t.Fatalf("unexpected result: %+v", res)
	}

	got, err := os.ReadFile(filepath.Join(instDir, "world", "level.dat"))
	if err != nil || string(got) != "nested-level-data" {
		t.Fatalf("unexpected level.dat: %q (err=%v)", string(got), err)
	}
	if _, err := os.Stat(filepath.Join(instDir, "world", ".DS_Store")); !os.IsNotExist(err) {
		t.Fatalf("expected .DS_Store to be ignored")
	}
	if _, err := os.Stat(filepath.Join(instDir, "world", "__MACOSX")); !os.IsNotExist(err) {
		t.Fatalf("expected __MACOSX to be ignored")
	}
}

func TestImportWorldTarGzAndCustomLevelName(t *testing.T) {
	mgr, instDir := setupWorldImportTest(t, "targz-world")
	if err := os.WriteFile(filepath.Join(instDir, "server.properties"), []byte("level-name=survival_season2\n"), 0o640); err != nil {
		t.Fatalf("write server.properties: %v", err)
	}

	archive := buildTestTarGz(t, []archiveEntry{
		{name: "./", isDir: true},
		{name: "./Survival/", isDir: true},
		{name: "./Survival/level.dat", content: "tar-level-data"},
		{name: "./Survival/DIM-1/region/r.0.0.mca", content: "nether-data"},
	})

	res, err := mgr.ImportWorld(context.Background(), "targz-world", "survival.tar.gz", archive, false)
	if err != nil {
		t.Fatalf("ImportWorld() error: %v", err)
	}
	if res.LevelName != "survival_season2" {
		t.Fatalf("expected level_name=survival_season2, got %q", res.LevelName)
	}
	if res.FilesExtracted != 2 {
		t.Fatalf("expected 2 extracted files, got %d", res.FilesExtracted)
	}

	got, err := os.ReadFile(filepath.Join(instDir, "survival_season2", "level.dat"))
	if err != nil || string(got) != "tar-level-data" {
		t.Fatalf("unexpected level.dat: %q (err=%v)", string(got), err)
	}
}

func TestImportWorldMissingLevelDat(t *testing.T) {
	mgr, _ := setupWorldImportTest(t, "missing-level")
	archive := buildTestZip(t, []archiveEntry{
		{name: "not-a-world/readme.txt", content: "hello"},
		{name: "too/deep/nested/level.dat", content: "too-deep"},
	})

	_, err := mgr.ImportWorld(context.Background(), "missing-level", "invalid.zip", archive, false)
	if !errors.Is(err, ErrInvalidWorldArchive) {
		t.Fatalf("expected ErrInvalidWorldArchive, got %v", err)
	}
}

func TestImportWorldBlocksZipSlipAndSymlinks(t *testing.T) {
	cases := []struct {
		name    string
		entries []archiveEntry
	}{
		{
			name: "parent traversal",
			entries: []archiveEntry{
				{name: "level.dat", content: "ok"},
				{name: "../../evil.txt", content: "pwned"},
			},
		},
		{
			name: "nested traversal",
			entries: []archiveEntry{
				{name: "world/level.dat", content: "ok"},
				{name: "world/../../evil.txt", content: "pwned"},
			},
		},
		{
			name: "absolute path",
			entries: []archiveEntry{
				{name: "level.dat", content: "ok"},
				{name: "/etc/passwd", content: "pwned"},
			},
		},
		{
			name: "symlink entry",
			entries: []archiveEntry{
				{name: "level.dat", content: "ok"},
				{name: "link", isSym: true, linkName: "/etc/passwd"},
			},
		},
	}

	for _, tc := range cases {
		t.Run("zip-"+tc.name, func(t *testing.T) {
			mgr, _ := setupWorldImportTest(t, "zipslip-test")
			archive := buildTestZip(t, tc.entries)
			_, err := mgr.ImportWorld(context.Background(), "zipslip-test", "evil.zip", archive, false)
			if !errors.Is(err, ErrPathTraversal) {
				t.Fatalf("expected ErrPathTraversal, got %v", err)
			}
		})

		t.Run("targz-"+tc.name, func(t *testing.T) {
			mgr, _ := setupWorldImportTest(t, "tarslip-test")
			archive := buildTestTarGz(t, tc.entries)
			_, err := mgr.ImportWorld(context.Background(), "tarslip-test", "evil.tar.gz", archive, false)
			if !errors.Is(err, ErrPathTraversal) {
				t.Fatalf("expected ErrPathTraversal, got %v", err)
			}
		})
	}
}

func TestImportWorldRejectsRunningInstance(t *testing.T) {
	mgr, _ := setupWorldImportTest(t, "running-inst")
	mgr.isActiveHook = func(id string) bool { return id == "running-inst" }

	archive := buildTestZip(t, []archiveEntry{
		{name: "level.dat", content: "data"},
	})

	_, err := mgr.ImportWorld(context.Background(), "running-inst", "world.zip", archive, false)
	if !errors.Is(err, ErrBackupRunning) {
		t.Fatalf("expected ErrBackupRunning, got %v", err)
	}
}

func TestImportWorldAutoBackupBeforeReplace(t *testing.T) {
	ctx := context.Background()
	mgr, instDir := setupWorldImportTest(t, "auto-backup")

	// Seed an existing world directory.
	existingWorld := filepath.Join(instDir, "world")
	if err := os.MkdirAll(existingWorld, 0o750); err != nil {
		t.Fatalf("MkdirAll: %v", err)
	}
	if err := os.WriteFile(filepath.Join(existingWorld, "level.dat"), []byte("old-world-nbt"), 0o640); err != nil {
		t.Fatalf("WriteFile: %v", err)
	}
	if err := os.WriteFile(filepath.Join(existingWorld, "old-only.txt"), []byte("legacy"), 0o640); err != nil {
		t.Fatalf("WriteFile: %v", err)
	}

	archive := buildTestZip(t, []archiveEntry{
		{name: "level.dat", content: "new-world-nbt"},
	})

	res, err := mgr.ImportWorld(ctx, "auto-backup", "replacement.zip", archive, true)
	if err != nil {
		t.Fatalf("ImportWorld() error: %v", err)
	}
	if !res.Imported || !res.BackupCreated || res.BackupFilename == "" {
		t.Fatalf("expected BackupCreated=true with filename, got %+v", res)
	}

	// Verify new world replaced the old world completely.
	got, err := os.ReadFile(filepath.Join(existingWorld, "level.dat"))
	if err != nil || string(got) != "new-world-nbt" {
		t.Fatalf("expected new-world-nbt, got %q (err=%v)", string(got), err)
	}
	if _, err := os.Stat(filepath.Join(existingWorld, "old-only.txt")); !os.IsNotExist(err) {
		t.Fatalf("expected old-only.txt to be removed after atomic world replacement")
	}

	// Verify backup was recorded in store and can restore the previous world.
	list, err := mgr.ListBackups(ctx, "auto-backup")
	if err != nil || len(list) != 1 {
		t.Fatalf("expected 1 backup in store, got %d (err=%v)", len(list), err)
	}
	if list[0].Filename != res.BackupFilename {
		t.Fatalf("backup filename mismatch: store=%q result=%q", list[0].Filename, res.BackupFilename)
	}
}
