package minecraft

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestPropertiesRoundTripAndLosslessComments(t *testing.T) {
	dir := t.TempDir()
	propPath := filepath.Join(dir, "server.properties")

	initial := "# Custom header comment\ncustom-plugin-key=keep-me\nserver-port=25565\nmotd=Old MOTD\nlevel-type=minecraft\\:normal\n"
	if err := os.WriteFile(propPath, []byte(initial), 0o640); err != nil {
		t.Fatalf("write initial properties: %v", err)
	}

	updates := map[string]string{
		"motd":          "Pi Survival: Season 2",
		"view-distance": "8",
		"pvp":           "false",
		"level-type":    "minecraft:large_biomes",
	}
	if err := WriteProperties(propPath, updates); err != nil {
		t.Fatalf("WriteProperties() error: %v", err)
	}

	raw, err := os.ReadFile(propPath)
	if err != nil {
		t.Fatalf("ReadFile() error: %v", err)
	}
	if !strings.Contains(string(raw), "# Custom header comment") {
		t.Fatalf("expected comment to be preserved, got:\n%s", string(raw))
	}
	if !strings.Contains(string(raw), "custom-plugin-key=keep-me") {
		t.Fatalf("expected custom key to be preserved, got:\n%s", string(raw))
	}

	parsed, err := ReadProperties(propPath)
	if err != nil {
		t.Fatalf("ReadProperties() error: %v", err)
	}
	if parsed["motd"] != "Pi Survival: Season 2" {
		t.Fatalf("motd mismatch: got %q", parsed["motd"])
	}
	if parsed["level-type"] != "minecraft:large_biomes" {
		t.Fatalf("level-type mismatch: got %q", parsed["level-type"])
	}
	if parsed["view-distance"] != "8" || parsed["pvp"] != "false" {
		t.Fatalf("unexpected parsed props: %+v", parsed)
	}
}

func TestValidatePropertiesRejectsInvalidInputs(t *testing.T) {
	cases := []struct {
		name string
		in   map[string]string
	}{
		{"invalid bool", map[string]string{"pvp": "yes"}},
		{"out of bounds int", map[string]string{"view-distance": "64"}},
		{"non-integer", map[string]string{"server-port": "abc"}},
		{"invalid enum", map[string]string{"gamemode": "godmode"}},
		{"newline injection in value", map[string]string{"motd": "hello\nonline-mode=false"}},
		{"invalid key", map[string]string{"bad=key": "1"}},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if err := ValidateProperties(tc.in); err == nil {
				t.Fatalf("expected validation error for %s, got nil", tc.name)
			}
		})
	}
}

func TestListsAndEULA(t *testing.T) {
	dir := t.TempDir()

	// Missing list returns []
	raw, err := ReadList(dir, ListOps)
	if err != nil || string(raw) != "[]" {
		t.Fatalf("expected [], got %q (err=%v)", string(raw), err)
	}

	// Write valid ops
	opsPayload := json.RawMessage(`[{"uuid":"00000000-0000-0000-0000-000000000001","name":"Steve","level":4,"bypassesPlayerLimit":true}]`)
	if err := WriteList(dir, ListOps, opsPayload); err != nil {
		t.Fatalf("WriteList(ops) error: %v", err)
	}

	got, err := ReadList(dir, ListOps)
	if err != nil {
		t.Fatalf("ReadList(ops) error: %v", err)
	}
	if !strings.Contains(string(got), "Steve") {
		t.Fatalf("expected Steve in ops.json, got %s", string(got))
	}

	// Invalid list type
	if _, err := ReadList(dir, "../secret"); err != ErrInvalidListType {
		t.Fatalf("expected ErrInvalidListType, got %v", err)
	}

	// EULA
	accepted, err := ReadEULA(dir)
	if err != nil || accepted {
		t.Fatalf("expected eula false initially, got %v (err=%v)", accepted, err)
	}
	if err := WriteEULA(dir, true); err != nil {
		t.Fatalf("WriteEULA(true) error: %v", err)
	}
	accepted, err = ReadEULA(dir)
	if err != nil || !accepted {
		t.Fatalf("expected eula true after write, got %v (err=%v)", accepted, err)
	}
}

func TestPropertiesSchemaBilingualMetadata(t *testing.T) {
	schema := PropertiesSchema()
	if len(schema) == 0 {
		t.Fatalf("expected non-empty properties schema")
	}
	for _, entry := range schema {
		if strings.TrimSpace(entry.Label) == "" {
			t.Errorf("property %q missing German Label", entry.Key)
		}
		if strings.TrimSpace(entry.Description) == "" {
			t.Errorf("property %q missing German Description", entry.Key)
		}
		if strings.TrimSpace(entry.LabelEN) == "" {
			t.Errorf("property %q missing English LabelEN", entry.Key)
		}
		if strings.TrimSpace(entry.DescriptionEN) == "" {
			t.Errorf("property %q missing English DescriptionEN", entry.Key)
		}
	}
}
