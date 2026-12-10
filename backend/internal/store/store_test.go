package store

import (
	"context"
	"errors"
	"path/filepath"
	"testing"
	"time"
)

func openTestStore(t *testing.T) *Store {
	t.Helper()
	dbPath := filepath.Join(t.TempDir(), "redberry-test.db")
	st, err := Open(dbPath)
	if err != nil {
		t.Fatalf("Open(%q) failed: %v", dbPath, err)
	}
	t.Cleanup(func() {
		_ = st.Close()
	})
	return st
}

func TestStoreWALModeAndDefaults(t *testing.T) {
	ctx := context.Background()
	st := openTestStore(t)

	mode, err := st.JournalMode(ctx)
	if err != nil {
		t.Fatalf("JournalMode() error: %v", err)
	}
	if mode != "wal" {
		t.Fatalf("expected journal_mode=wal, got %q", mode)
	}

	if got := st.GetSystemRAMBufferMB(ctx); got != DefaultSystemRAMBufferMB {
		t.Fatalf("expected default buffer %d, got %d", DefaultSystemRAMBufferMB, got)
	}

	authEnabled, err := st.GetSetting(ctx, SettingAuthEnabled)
	if err != nil {
		t.Fatalf("GetSetting(auth_enabled) error: %v", err)
	}
	if authEnabled != "false" {
		t.Fatalf("expected auth_enabled=false, got %q", authEnabled)
	}
}

func TestStoreInstancesAndBackupCascade(t *testing.T) {
	ctx := context.Background()
	st := openTestStore(t)

	inst := &Instance{
		ID:           "survival-1",
		Name:         "Pi Survival",
		Engine:       "paper",
		MCVersion:    "1.21.4",
		Port:         25565,
		RAMMB:        2048,
		JVMArgs:      "-XX:+UseG1GC",
		JavaPath:     "/usr/bin/java",
		EULAAccepted: true,
		AutoStart:    true,
	}

	if err := st.CreateInstance(ctx, inst); err != nil {
		t.Fatalf("CreateInstance() error: %v", err)
	}

	got, err := st.GetInstance(ctx, "survival-1")
	if err != nil {
		t.Fatalf("GetInstance() error: %v", err)
	}
	if got.Name != inst.Name || got.Engine != "paper" || got.Port != 25565 || got.RAMMB != 2048 || !got.EULAAccepted || !got.AutoStart {
		t.Fatalf("unexpected instance fetched: %+v", got)
	}

	// Update
	got.Name = "Pi Survival Updated"
	got.RAMMB = 3072
	if err := st.UpdateInstance(ctx, got); err != nil {
		t.Fatalf("UpdateInstance() error: %v", err)
	}

	list, err := st.ListInstances(ctx)
	if err != nil {
		t.Fatalf("ListInstances() error: %v", err)
	}
	if len(list) != 1 || list[0].RAMMB != 3072 || list[0].Name != "Pi Survival Updated" {
		t.Fatalf("unexpected list result: %+v", list)
	}

	// Create backup linked to instance
	b := &Backup{
		ID:         "bak-1",
		InstanceID: "survival-1",
		Filename:   "survival-1-2026.tar.gz",
		SizeBytes:  1048576,
	}
	if err := st.CreateBackup(ctx, b); err != nil {
		t.Fatalf("CreateBackup() error: %v", err)
	}

	backups, err := st.ListBackups(ctx, "survival-1")
	if err != nil || len(backups) != 1 {
		t.Fatalf("ListBackups() = %+v, %v", backups, err)
	}

	// Delete instance should cascade delete backups
	if err := st.DeleteInstance(ctx, "survival-1"); err != nil {
		t.Fatalf("DeleteInstance() error: %v", err)
	}

	_, err = st.GetInstance(ctx, "survival-1")
	if !errors.Is(err, ErrNotFound) {
		t.Fatalf("expected ErrNotFound after delete, got %v", err)
	}

	backups, err = st.ListBackups(ctx, "survival-1")
	if err != nil {
		t.Fatalf("ListBackups() after cascade error: %v", err)
	}
	if len(backups) != 0 {
		t.Fatalf("expected backups to be cascade-deleted, found %d", len(backups))
	}
}

func TestStoreSessionsAndResetAuth(t *testing.T) {
	ctx := context.Background()
	st := openTestStore(t)

	if err := st.SetSetting(ctx, SettingAuthEnabled, "true"); err != nil {
		t.Fatalf("SetSetting error: %v", err)
	}
	if err := st.SetSetting(ctx, SettingAuthUsername, "admin"); err != nil {
		t.Fatalf("SetSetting error: %v", err)
	}
	if err := st.SetSetting(ctx, SettingAuthPasswordHash, "$argon2id$dummy"); err != nil {
		t.Fatalf("SetSetting error: %v", err)
	}

	now := time.Now().UTC()
	if err := st.CreateSession(ctx, Session{
		TokenHash: "active-hash",
		ExpiresAt: now.Add(24 * time.Hour),
		CreatedAt: now,
	}); err != nil {
		t.Fatalf("CreateSession active error: %v", err)
	}
	if err := st.CreateSession(ctx, Session{
		TokenHash: "expired-hash",
		ExpiresAt: now.Add(-1 * time.Hour),
		CreatedAt: now.Add(-2 * time.Hour),
	}); err != nil {
		t.Fatalf("CreateSession expired error: %v", err)
	}

	purged, err := st.PurgeExpiredSessions(ctx, now)
	if err != nil || purged != 1 {
		t.Fatalf("expected 1 purged session, got %d (err=%v)", purged, err)
	}

	if _, err := st.GetSession(ctx, "active-hash"); err != nil {
		t.Fatalf("expected active session to remain, got err=%v", err)
	}

	// ResetAuth clears auth settings and revokes all sessions
	if err := st.ResetAuth(ctx); err != nil {
		t.Fatalf("ResetAuth() error: %v", err)
	}

	enabled, _ := st.GetSetting(ctx, SettingAuthEnabled)
	user, _ := st.GetSetting(ctx, SettingAuthUsername)
	hash, _ := st.GetSetting(ctx, SettingAuthPasswordHash)
	if enabled != "false" || user != "" || hash != "" {
		t.Fatalf("ResetAuth did not clear auth settings: enabled=%q user=%q hash=%q", enabled, user, hash)
	}

	_, err = st.GetSession(ctx, "active-hash")
	if !errors.Is(err, ErrNotFound) {
		t.Fatalf("expected active session to be revoked, got err=%v", err)
	}
}
