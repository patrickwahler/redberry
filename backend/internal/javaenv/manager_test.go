package javaenv

import (
	"archive/tar"
	"bytes"
	"compress/gzip"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
)

func TestRequiredMajorVersion(t *testing.T) {
	cases := []struct {
		mc   string
		want int
	}{
		{"26.4", 25},
		{"26.1.2", 25},
		{"26.4-rc-1", 25},
		{"1.21.11", 21},
		{"1.21.4", 21},
		{"1.20.4", 21},
	}
	for _, tc := range cases {
		if got := RequiredMajorVersion(tc.mc); got != tc.want {
			t.Errorf("RequiredMajorVersion(%q) = %d, want %d", tc.mc, got, tc.want)
		}
	}
}

func TestParseJavaMajorVersion(t *testing.T) {
	if v, ok := parseJavaMajorVersion(`openjdk version "21.0.5" 2024-10-15`); !ok || v != 21 {
		t.Fatalf("expected 21, got %d (%v)", v, ok)
	}
	if v, ok := parseJavaMajorVersion(`openjdk version "25.0.5.1" 2026-10-20`); !ok || v != 25 {
		t.Fatalf("expected 25, got %d (%v)", v, ok)
	}
	if v, ok := parseJavaMajorVersion(`java version "1.8.0_391"`); !ok || v != 8 {
		t.Fatalf("expected 8, got %d (%v)", v, ok)
	}
}

func TestEnsureJavaDownloadsAndExtracts(t *testing.T) {
	// Build a minimal mock Temurin tar.gz archive containing jdk-25-jre/bin/java
	var buf bytes.Buffer
	gw := gzip.NewWriter(&buf)
	tw := tar.NewWriter(gw)
	javaContent := []byte("#!/bin/sh\necho mock-java-25\n")
	if err := tw.WriteHeader(&tar.Header{
		Name:     "jdk-25.0.5+2-jre/bin/java",
		Mode:     0o755,
		Size:     int64(len(javaContent)),
		Typeflag: tar.TypeReg,
	}); err != nil {
		t.Fatal(err)
	}
	if _, err := tw.Write(javaContent); err != nil {
		t.Fatal(err)
	}
	_ = tw.Close()
	_ = gw.Close()

	archiveBytes := buf.Bytes()
	sum := sha256.Sum256(archiveBytes)
	checksum := hex.EncodeToString(sum[:])

	var srv *httptest.Server
	srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/v3/assets/latest/25/hotspot":
			fmt.Fprintf(w, `[{"binary":{"package":{"name":"temurin-25.tar.gz","link":"%s/dl/temurin-25.tar.gz","checksum":"%s","size":%d}}}]`, srv.URL, checksum, len(archiveBytes))
		case "/dl/temurin-25.tar.gz":
			_, _ = w.Write(archiveBytes)
		default:
			http.NotFound(w, r)
		}
	}))
	defer srv.Close()

	runtimesDir := filepath.Join(t.TempDir(), "runtimes")
	mgr := NewManager(runtimesDir, Options{
		AdoptiumBaseURL:  srv.URL,
		GOOS:             "linux",
		GOARCH:           "arm64",
		DetectSystemJava: func(string) (int, bool) { return 21, true },
	})

	binPath, err := mgr.EnsureJava(context.Background(), 25, nil)
	if err != nil {
		t.Fatalf("EnsureJava(25) error: %v", err)
	}
	wantPath := filepath.Join(runtimesDir, "java-25", "bin", "java")
	if binPath != wantPath {
		t.Fatalf("expected %q, got %q", wantPath, binPath)
	}
	if _, err := os.Stat(binPath); err != nil {
		t.Fatalf("expected extracted java binary to exist: %v", err)
	}
}
