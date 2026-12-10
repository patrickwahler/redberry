package minecraft

import (
	"bufio"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

// ErrInvalidListType is returned when an unknown Minecraft JSON list type is requested.
var ErrInvalidListType = errors.New("invalid list type: must be one of ops, whitelist, banned-players, banned-ips")

const (
	ListOps           = "ops"
	ListWhitelist     = "whitelist"
	ListBannedPlayers = "banned-players"
	ListBannedIPs     = "banned-ips"
)

// OpEntry represents an entry in ops.json.
type OpEntry struct {
	UUID                string `json:"uuid"`
	Name                string `json:"name"`
	Level               int    `json:"level"`
	BypassesPlayerLimit bool   `json:"bypassesPlayerLimit"`
}

// WhitelistEntry represents an entry in whitelist.json.
type WhitelistEntry struct {
	UUID string `json:"uuid"`
	Name string `json:"name"`
}

// BannedPlayerEntry represents an entry in banned-players.json.
type BannedPlayerEntry struct {
	UUID    string `json:"uuid"`
	Name    string `json:"name"`
	Created string `json:"created"`
	Source  string `json:"source"`
	Expires string `json:"expires"`
	Reason  string `json:"reason"`
}

// BannedIPEntry represents an entry in banned-ips.json.
type BannedIPEntry struct {
	IP      string `json:"ip"`
	Created string `json:"created"`
	Source  string `json:"source"`
	Expires string `json:"expires"`
	Reason  string `json:"reason"`
}

func listFilename(listType string) (string, error) {
	switch strings.ToLower(strings.TrimSpace(listType)) {
	case ListOps:
		return "ops.json", nil
	case ListWhitelist:
		return "whitelist.json", nil
	case ListBannedPlayers:
		return "banned-players.json", nil
	case ListBannedIPs:
		return "banned-ips.json", nil
	default:
		return "", ErrInvalidListType
	}
}

// ReadList reads a Minecraft JSON list file from instanceDir.
// Returns an empty JSON array "[]" if the file does not exist yet.
func ReadList(instanceDir, listType string) (json.RawMessage, error) {
	filename, err := listFilename(listType)
	if err != nil {
		return nil, err
	}

	fullPath := filepath.Join(instanceDir, filename)
	raw, err := os.ReadFile(fullPath)
	if err != nil {
		if os.IsNotExist(err) {
			return json.RawMessage("[]"), nil
		}
		return nil, fmt.Errorf("read %s: %w", filename, err)
	}

	trimmed := strings.TrimSpace(string(raw))
	if trimmed == "" {
		return json.RawMessage("[]"), nil
	}

	if !json.Valid([]byte(trimmed)) {
		return nil, fmt.Errorf("%s contains invalid JSON", filename)
	}

	return json.RawMessage(trimmed), nil
}

// WriteList validates and atomically writes a Minecraft JSON list file.
func WriteList(instanceDir, listType string, data json.RawMessage) error {
	filename, err := listFilename(listType)
	if err != nil {
		return err
	}

	var formatted []byte
	switch strings.ToLower(strings.TrimSpace(listType)) {
	case ListOps:
		var entries []OpEntry
		if err := json.Unmarshal(data, &entries); err != nil {
			return fmt.Errorf("invalid ops.json payload: %w", err)
		}
		if entries == nil {
			entries = []OpEntry{}
		}
		for i := range entries {
			if strings.TrimSpace(entries[i].Name) == "" {
				return fmt.Errorf("ops entry %d: name is required", i)
			}
			if entries[i].Level < 1 || entries[i].Level > 4 {
				entries[i].Level = 4
			}
		}
		formatted, err = json.MarshalIndent(entries, "", "  ")
	case ListWhitelist:
		var entries []WhitelistEntry
		if err := json.Unmarshal(data, &entries); err != nil {
			return fmt.Errorf("invalid whitelist.json payload: %w", err)
		}
		if entries == nil {
			entries = []WhitelistEntry{}
		}
		for i := range entries {
			if strings.TrimSpace(entries[i].Name) == "" {
				return fmt.Errorf("whitelist entry %d: name is required", i)
			}
		}
		formatted, err = json.MarshalIndent(entries, "", "  ")
	case ListBannedPlayers:
		var entries []BannedPlayerEntry
		if err := json.Unmarshal(data, &entries); err != nil {
			return fmt.Errorf("invalid banned-players.json payload: %w", err)
		}
		if entries == nil {
			entries = []BannedPlayerEntry{}
		}
		for i := range entries {
			if strings.TrimSpace(entries[i].Name) == "" {
				return fmt.Errorf("banned-players entry %d: name is required", i)
			}
		}
		formatted, err = json.MarshalIndent(entries, "", "  ")
	case ListBannedIPs:
		var entries []BannedIPEntry
		if err := json.Unmarshal(data, &entries); err != nil {
			return fmt.Errorf("invalid banned-ips.json payload: %w", err)
		}
		if entries == nil {
			entries = []BannedIPEntry{}
		}
		for i := range entries {
			if strings.TrimSpace(entries[i].IP) == "" {
				return fmt.Errorf("banned-ips entry %d: ip is required", i)
			}
		}
		formatted, err = json.MarshalIndent(entries, "", "  ")
	}
	if err != nil {
		return fmt.Errorf("marshal %s: %w", filename, err)
	}

	formatted = append(formatted, '\n')
	return atomicWriteFile(filepath.Join(instanceDir, filename), formatted, 0o640)
}

// ReadEULA checks whether eula=true is set in <instanceDir>/eula.txt.
func ReadEULA(instanceDir string) (bool, error) {
	f, err := os.Open(filepath.Join(instanceDir, "eula.txt"))
	if err != nil {
		if os.IsNotExist(err) {
			return false, nil
		}
		return false, err
	}
	defer f.Close()

	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		if strings.EqualFold(line, "eula=true") {
			return true, nil
		}
	}
	return false, scanner.Err()
}

// WriteEULA atomically writes eula.txt in instanceDir.
func WriteEULA(instanceDir string, accepted bool) error {
	val := "false"
	if accepted {
		val = "true"
	}
	content := fmt.Sprintf("#By changing the setting below to TRUE you are indicating your agreement to our EULA (https://aka.ms/MinecraftEULA).\n#Managed by RedBerry\neula=%s\n", val)
	return atomicWriteFile(filepath.Join(instanceDir, "eula.txt"), []byte(content), 0o640)
}
