package addons

import (
	"archive/zip"
	"bytes"
	"context"
	"crypto/sha512"
	"encoding/hex"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/patrickwahler/redberry/internal/instances"
	"github.com/patrickwahler/redberry/internal/store"
)

type stubInstances struct {
	baseDir string
	items   map[string]store.Instance
}

func (s *stubInstances) Get(_ context.Context, id string) (*instances.InstanceView, error) {
	if err := instances.ValidateID(id); err != nil {
		return nil, err
	}
	inst, ok := s.items[id]
	if !ok {
		return nil, store.ErrNotFound
	}
	return &instances.InstanceView{Instance: inst}, nil
}

func (s *stubInstances) InstanceDir(id string) (string, error) {
	if err := instances.ValidateID(id); err != nil {
		return "", err
	}
	return filepath.Join(s.baseDir, id), nil
}

func makeTestJAR(t *testing.T, entries map[string]string) []byte {
	t.Helper()
	var buf bytes.Buffer
	zw := zip.NewWriter(&buf)
	for name, body := range entries {
		w, err := zw.Create(name)
		if err != nil {
			t.Fatalf("zip create %s: %v", name, err)
		}
		if _, err := w.Write([]byte(body)); err != nil {
			t.Fatalf("zip write %s: %v", name, err)
		}
	}
	if err := zw.Close(); err != nil {
		t.Fatalf("zip close: %v", err)
	}
	return buf.Bytes()
}

func assertAddonErrorCode(t *testing.T, err error, wantCode string) {
	t.Helper()
	if err == nil {
		t.Fatalf("expected AddonError with code %q, got nil", wantCode)
	}
	var ae *AddonError
	if !errors.As(err, &ae) {
		t.Fatalf("expected *AddonError(%q), got %T: %v", wantCode, err, err)
	}
	if ae.Code != wantCode {
		t.Fatalf("expected error code %q, got %q (message: %s)", wantCode, ae.Code, ae.Message)
	}
}

func TestEngineMatrix(t *testing.T) {
	cases := []struct {
		engine    string
		supported bool
		kind      string
		dir       string
		loaders   []string
	}{
		{"paper", true, "plugins", "plugins", []string{"paper", "spigot", "bukkit", "purpur"}},
		{"purpur", true, "plugins", "plugins", []string{"paper", "spigot", "bukkit", "purpur"}},
		{"leaf", true, "plugins", "plugins", []string{"paper", "spigot", "bukkit", "purpur"}},
		{"folia", true, "plugins", "plugins", []string{"folia"}},
		{"fabric", true, "mods", "mods", []string{"fabric"}},
		{"vanilla", false, "none", "", nil},
		{"unknown", false, "none", "", nil},
	}

	for _, tc := range cases {
		cap := CapabilityForEngine(tc.engine)
		if cap.Supported != tc.supported || cap.Kind != tc.kind || cap.DirName != tc.dir {
			t.Errorf("engine %q: got (%v, %q, %q), want (%v, %q, %q)",
				tc.engine, cap.Supported, cap.Kind, cap.DirName, tc.supported, tc.kind, tc.dir)
		}
		if len(cap.ModrinthLoaders) != len(tc.loaders) {
			t.Errorf("engine %q loaders: got %v, want %v", tc.engine, cap.ModrinthLoaders, tc.loaders)
		}
	}
}

func TestValidateFilenameSecurity(t *testing.T) {
	valid := []string{
		"Geyser-Spigot.jar",
		"lithium-mc1.21.4-0.14.0+build.1.jar",
		"My_Plugin.jar.disabled",
		"a.jar",
	}
	for _, f := range valid {
		if err := ValidateFilename(f); err != nil {
			t.Errorf("expected %q to be valid, got error: %v", f, err)
		}
	}

	invalid := []string{
		"",
		"../evil.jar",
		"sub/plugin.jar",
		`sub\plugin.jar`,
		"foo..bar.jar",
		"null\x00byte.jar",
		"plugin with spaces.jar",
		"script.sh",
		"plugin.zip",
		"plugin.jar.bak",
		strings.Repeat("a", 129) + ".jar",
	}
	for _, f := range invalid {
		if err := ValidateFilename(f); err == nil {
			t.Errorf("expected %q to be rejected, but it passed", f)
		}
	}
}

func TestUploadValidationToggleAndDelete(t *testing.T) {
	ctx := context.Background()
	tmp := t.TempDir()

	stub := &stubInstances{
		baseDir: tmp,
		items: map[string]store.Instance{
			"paper-srv":   {ID: "paper-srv", Engine: "paper", MCVersion: "26.4"},
			"fabric-srv":  {ID: "fabric-srv", Engine: "fabric", MCVersion: "26.4"},
			"vanilla-srv": {ID: "vanilla-srv", Engine: "vanilla", MCVersion: "26.4"},
		},
	}
	mgr := NewManager(stub)

	paperPluginJAR := makeTestJAR(t, map[string]string{
		"paper-plugin.yml": "name: Geyser\nversion: 1.0\n",
	})
	bukkitPluginJAR := makeTestJAR(t, map[string]string{
		"plugin.yml": "name: Essentials\nversion: 1.0\n",
	})
	fabricModJAR := makeTestJAR(t, map[string]string{
		"fabric.mod.json": `{"schemaVersion":1,"id":"lithium","version":"1.0.0"}`,
	})
	forgeModJAR := makeTestJAR(t, map[string]string{
		"META-INF/mods.toml": `modLoader="javafml"`,
	})
	neoforgeModJAR := makeTestJAR(t, map[string]string{
		"META-INF/neoforge.mods.toml": `modLoader="javafml"`,
	})
	universalJAR := makeTestJAR(t, map[string]string{
		"plugin.yml":      "name: Universal\n",
		"fabric.mod.json": `{"id":"universal"}`,
	})
	corruptBytes := []byte("this is not a zip archive at all")
	emptyZipBytes := makeTestJAR(t, map[string]string{})

	// 1. Vanilla returns supported=false on List and rejects Upload.
	vanillaList, err := mgr.List(ctx, "vanilla-srv")
	if err != nil {
		t.Fatalf("vanilla List: %v", err)
	}
	if vanillaList.Supported || vanillaList.Kind != "none" || len(vanillaList.Items) != 0 {
		t.Fatalf("unexpected vanilla list: %+v", vanillaList)
	}
	_, err = mgr.Upload(ctx, "vanilla-srv", "Geyser.jar", bytes.NewReader(paperPluginJAR))
	assertAddonErrorCode(t, err, CodeUnsupportedEngine)

	// 2. Valid plugin upload on Paper.
	item, err := mgr.Upload(ctx, "paper-srv", "Geyser-Spigot.jar", bytes.NewReader(paperPluginJAR))
	if err != nil {
		t.Fatalf("upload valid paper plugin: %v", err)
	}
	if item.Filename != "Geyser-Spigot.jar" || item.Name != "Geyser-Spigot" || !item.Enabled || item.SizeBytes == 0 {
		t.Fatalf("unexpected uploaded item: %+v", item)
	}

	// 3. Valid Fabric mod upload on Fabric.
	modItem, err := mgr.Upload(ctx, "fabric-srv", "lithium-1.0.jar", bytes.NewReader(fabricModJAR))
	if err != nil {
		t.Fatalf("upload valid fabric mod: %v", err)
	}
	if modItem.Filename != "lithium-1.0.jar" || modItem.Name != "lithium-1.0" || !modItem.Enabled {
		t.Fatalf("unexpected uploaded fabric mod: %+v", modItem)
	}

	// 4. Universal JAR accepted on both Paper and Fabric.
	if _, err := mgr.Upload(ctx, "paper-srv", "Universal.jar", bytes.NewReader(universalJAR)); err != nil {
		t.Fatalf("universal JAR should be allowed on Paper: %v", err)
	}
	if _, err := mgr.Upload(ctx, "fabric-srv", "Universal.jar", bytes.NewReader(universalJAR)); err != nil {
		t.Fatalf("universal JAR should be allowed on Fabric: %v", err)
	}

	// 5. Fabric-on-Paper mismatch rejected.
	_, err = mgr.Upload(ctx, "paper-srv", "lithium.jar", bytes.NewReader(fabricModJAR))
	assertAddonErrorCode(t, err, CodeEngineMismatch)

	// 6. Paper/Bukkit-on-Fabric mismatch rejected.
	_, err = mgr.Upload(ctx, "fabric-srv", "Essentials.jar", bytes.NewReader(bukkitPluginJAR))
	assertAddonErrorCode(t, err, CodeEngineMismatch)

	// 7. Forge/NeoForge rejected on both Paper and Fabric.
	_, err = mgr.Upload(ctx, "paper-srv", "forge-mod.jar", bytes.NewReader(forgeModJAR))
	assertAddonErrorCode(t, err, CodeEngineMismatch)
	_, err = mgr.Upload(ctx, "fabric-srv", "neoforge-mod.jar", bytes.NewReader(neoforgeModJAR))
	assertAddonErrorCode(t, err, CodeEngineMismatch)

	// 8. Corrupt non-ZIP and empty ZIP rejected.
	_, err = mgr.Upload(ctx, "paper-srv", "corrupt.jar", bytes.NewReader(corruptBytes))
	assertAddonErrorCode(t, err, CodeInvalidJAR)
	_, err = mgr.Upload(ctx, "paper-srv", "empty.jar", bytes.NewReader(emptyZipBytes))
	assertAddonErrorCode(t, err, CodeInvalidJAR)

	// 9. Toggle .jar -> .jar.disabled -> .jar.
	disabled, err := mgr.Toggle(ctx, "paper-srv", "Geyser-Spigot.jar")
	if err != nil {
		t.Fatalf("toggle disable: %v", err)
	}
	if disabled.Filename != "Geyser-Spigot.jar.disabled" || disabled.Name != "Geyser-Spigot" || disabled.Enabled {
		t.Fatalf("unexpected disabled item: %+v", disabled)
	}

	listed, err := mgr.List(ctx, "paper-srv")
	if err != nil {
		t.Fatalf("list paper-srv: %v", err)
	}
	if !listed.Supported || listed.Kind != "plugins" || len(listed.Items) != 2 {
		t.Fatalf("unexpected paper list: %+v", listed)
	}

	reenabled, err := mgr.Toggle(ctx, "paper-srv", "Geyser-Spigot.jar.disabled")
	if err != nil {
		t.Fatalf("toggle enable: %v", err)
	}
	if reenabled.Filename != "Geyser-Spigot.jar" || !reenabled.Enabled {
		t.Fatalf("unexpected re-enabled item: %+v", reenabled)
	}

	// 10. Delete addon and verify removal.
	if err := mgr.Delete(ctx, "paper-srv", "Geyser-Spigot.jar"); err != nil {
		t.Fatalf("delete addon: %v", err)
	}
	if err := mgr.Delete(ctx, "paper-srv", "Geyser-Spigot.jar"); !errors.Is(err, ErrAddonNotFound) {
		t.Fatalf("expected ErrAddonNotFound on second delete, got %v", err)
	}
	// Ensure no leftover temp files in plugins dir.
	entries, _ := os.ReadDir(filepath.Join(tmp, "paper-srv", "plugins"))
	for _, e := range entries {
		if strings.HasPrefix(e.Name(), ".redberry-") {
			t.Fatalf("leftover temp file found: %s", e.Name())
		}
	}
}

func TestModrinthSearchAndSHA512Install(t *testing.T) {
	ctx := context.Background()
	tmp := t.TempDir()

	fabricModJAR := makeTestJAR(t, map[string]string{
		"fabric.mod.json": `{"schemaVersion":1,"id":"lithium","version":"0.15.0"}`,
	})
	sum := sha512.Sum512(fabricModJAR)
	goodSHA512 := hex.EncodeToString(sum[:])
	badSHA512 := strings.Repeat("0", 128)

	var seenSearchFacets string
	var seenLoaders string
	var seenGameVersions string

	var mock *httptest.Server
	mock = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch {
		case r.URL.Path == "/v2/search":
			seenSearchFacets = r.URL.Query().Get("facets")
			_ = json.NewEncoder(w).Encode(map[string]any{
				"hits": []map[string]any{
					{
						"project_id":  "gvQqBUqZ",
						"slug":        "lithium",
						"title":       "Lithium",
						"description": "No-compromises game logic optimization mod",
						"author":      "jellysquid3",
						"downloads":   5000000,
						"icon_url":    "https://cdn.modrinth.com/data/gvQqBUqZ/icon.png",
					},
				},
			})

		case r.URL.Path == "/v2/project/gvQqBUqZ/version":
			seenLoaders = r.URL.Query().Get("loaders")
			seenGameVersions = r.URL.Query().Get("game_versions")
			_ = json.NewEncoder(w).Encode([]map[string]any{
				{
					"id":             "ver1",
					"project_id":     "gvQqBUqZ",
					"version_number": "0.15.0+mc26.4",
					"version_type":   "release",
					"files": []map[string]any{
						{
							"url":      mock.URL + "/files/lithium-0.15.0.jar",
							"filename": "lithium-0.15.0.jar",
							"primary":  true,
							"size":     len(fabricModJAR),
							"hashes":   map[string]string{"sha512": goodSHA512},
						},
					},
					"dependencies": []map[string]any{
						{"project_id": "P7dR8mSH", "dependency_type": "required"},
						{"project_id": "opt123", "dependency_type": "optional"},
					},
				},
			})

		case r.URL.Path == "/v2/project/badhash/version":
			_ = json.NewEncoder(w).Encode([]map[string]any{
				{
					"id":             "ver-bad",
					"project_id":     "badhash",
					"version_number": "1.0.0",
					"version_type":   "release",
					"files": []map[string]any{
						{
							"url":      mock.URL + "/files/lithium-0.15.0.jar",
							"filename": "badhash.jar",
							"primary":  true,
							"hashes":   map[string]string{"sha512": badSHA512},
						},
					},
				},
			})

		case r.URL.Path == "/v2/project/incompat/version":
			_ = json.NewEncoder(w).Encode([]map[string]any{})

		case r.URL.Path == "/files/lithium-0.15.0.jar":
			_, _ = w.Write(fabricModJAR)

		default:
			http.NotFound(w, r)
		}
	}))
	defer mock.Close()

	stub := &stubInstances{
		baseDir: tmp,
		items: map[string]store.Instance{
			"fabric-srv": {ID: "fabric-srv", Engine: "fabric", MCVersion: "26.4"},
			"paper-srv":  {ID: "paper-srv", Engine: "paper", MCVersion: "26.4"},
		},
	}
	mgr := NewManager(stub, Options{ModrinthBaseURL: mock.URL})

	// 1. Search on Paper checks Paper/Spigot/Bukkit/Purpur facets + versions:26.4.
	searchPaper, err := mgr.Search(ctx, "paper-srv", "geyser", 12)
	if err != nil {
		t.Fatalf("paper search: %v", err)
	}
	if searchPaper.Engine != "paper" || searchPaper.Kind != "plugins" || searchPaper.MCVersion != "26.4" {
		t.Fatalf("unexpected paper search metadata: %+v", searchPaper)
	}
	if !strings.Contains(seenSearchFacets, `"versions:26.4"`) ||
		!strings.Contains(seenSearchFacets, `"categories:paper"`) ||
		!strings.Contains(seenSearchFacets, `"categories:purpur"`) {
		t.Fatalf("unexpected paper search facets: %s", seenSearchFacets)
	}

	// 2. Search on Fabric checks fabric facet + versions:26.4.
	searchFabric, err := mgr.Search(ctx, "fabric-srv", "lithium", 12)
	if err != nil {
		t.Fatalf("fabric search: %v", err)
	}
	if len(searchFabric.Hits) != 1 || searchFabric.Hits[0].ProjectID != "gvQqBUqZ" {
		t.Fatalf("unexpected fabric search hits: %+v", searchFabric.Hits)
	}
	if !strings.Contains(seenSearchFacets, `"categories:fabric"`) {
		t.Fatalf("unexpected fabric search facets: %s", seenSearchFacets)
	}

	// 3. SHA512-verified install on Fabric succeeds and returns required_dependencies.
	res, err := mgr.Install(ctx, "fabric-srv", "gvQqBUqZ")
	if err != nil {
		t.Fatalf("fabric install: %v", err)
	}
	if seenLoaders != `["fabric"]` || seenGameVersions != `["26.4"]` {
		t.Fatalf("unexpected version query params: loaders=%s game_versions=%s", seenLoaders, seenGameVersions)
	}
	if res.VersionNumber != "0.15.0+mc26.4" || res.Item.Filename != "lithium-0.15.0.jar" || !res.Item.Enabled {
		t.Fatalf("unexpected install result: %+v", res)
	}
	if len(res.RequiredDependencies) != 1 || res.RequiredDependencies[0] != "P7dR8mSH" {
		t.Fatalf("unexpected required dependencies: %+v", res.RequiredDependencies)
	}

	// 4. SHA-512 mismatch fails and does not install the file.
	if _, err := mgr.Install(ctx, "fabric-srv", "badhash"); err == nil || !strings.Contains(err.Error(), "SHA-512") {
		t.Fatalf("expected SHA-512 mismatch error, got: %v", err)
	}
	if _, err := os.Stat(filepath.Join(tmp, "fabric-srv", "mods", "badhash.jar")); !os.IsNotExist(err) {
		t.Fatalf("badhash.jar should not exist after SHA-512 failure")
	}

	// 5. No compatible version returns CodeNoCompatibleVersion with clear message.
	_, err = mgr.Install(ctx, "fabric-srv", "incompat")
	assertAddonErrorCode(t, err, CodeNoCompatibleVersion)
	if !strings.Contains(err.Error(), "fabric 26.4") {
		t.Fatalf("expected error message to mention engine & version, got: %v", err)
	}
}
