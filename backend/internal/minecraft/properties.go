package minecraft

import (
	"bufio"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
)

const (
	CategoryGameplay    = "gameplay"
	CategoryWorld       = "world"
	CategoryNetwork     = "network"
	CategorySecurity    = "security"
	CategoryPerformance = "performance"
	CategoryAdvanced    = "advanced"
)

// PropertySchema describes a standard Minecraft server.properties entry.
type PropertySchema struct {
	Key         string   `json:"key"`
	Category    string   `json:"category"`
	Type        string   `json:"type"` // string | int | bool | enum
	Default     string   `json:"default"`
	Options     []string `json:"options,omitempty"`
	Min         *int     `json:"min,omitempty"`
	Max         *int     `json:"max,omitempty"`
	Label       string   `json:"label"`
	Description string   `json:"description"`
}

func intPtr(v int) *int { return &v }

var propertiesCatalog = []PropertySchema{
	// --- Gameplay ---
	{
		Key: "gamemode", Category: CategoryGameplay, Type: "enum", Default: "survival",
		Options:     []string{"survival", "creative", "adventure", "spectator"},
		Label:       "Spielmodus",
		Description: "Standard-Spielmodus für neue Spieler auf dem Server.",
	},
	{
		Key: "difficulty", Category: CategoryGameplay, Type: "enum", Default: "easy",
		Options:     []string{"peaceful", "easy", "normal", "hard"},
		Label:       "Schwierigkeitsgrad",
		Description: "Legt Schaden, Hunger und Monster-Verhalten fest.",
	},
	{
		Key: "hardcore", Category: CategoryGameplay, Type: "bool", Default: "false",
		Label:       "Hardcore-Modus",
		Description: "Spieler werden beim Tod dauerhaft in den Zuschauermodus versetzt.",
	},
	{
		Key: "force-gamemode", Category: CategoryGameplay, Type: "bool", Default: "false",
		Label:       "Spielmodus erzwingen",
		Description: "Setzt Spieler bei jedem Beitritt auf den Standard-Spielmodus zurück.",
	},
	{
		Key: "pvp", Category: CategoryGameplay, Type: "bool", Default: "true",
		Label:       "PvP aktivieren",
		Description: "Erlaubt Spielern, sich gegenseitig Schaden zuzufügen.",
	},
	{
		Key: "allow-flight", Category: CategoryGameplay, Type: "bool", Default: "false",
		Label:       "Fliegen erlauben",
		Description: "Verhindert, dass Spieler im Überlebensmodus wegen Fliegens gekickt werden.",
	},
	{
		Key: "allow-nether", Category: CategoryGameplay, Type: "bool", Default: "true",
		Label:       "Nether aktivieren",
		Description: "Erlaubt Spielern das Betreten der Nether-Dimension.",
	},
	{
		Key: "spawn-monsters", Category: CategoryGameplay, Type: "bool", Default: "true",
		Label:       "Monster spawnen",
		Description: "Bestimmt, ob feindliche Kreaturen in der Welt erscheinen.",
	},
	{
		Key: "spawn-animals", Category: CategoryGameplay, Type: "bool", Default: "true",
		Label:       "Tiere spawnen",
		Description: "Bestimmt, ob friedliche Tiere in der Welt erscheinen.",
	},
	{
		Key: "spawn-npcs", Category: CategoryGameplay, Type: "bool", Default: "true",
		Label:       "Dorfbewohner spawnen",
		Description: "Bestimmt, ob Dorfbewohner (NPCs) generiert werden.",
	},
	{
		Key: "enable-command-block", Category: CategoryGameplay, Type: "bool", Default: "false",
		Label:       "Befehlsblöcke aktivieren",
		Description: "Erlaubt die Ausführung von Befehlsblöcken auf dem Server.",
	},
	{
		Key: "spawn-protection", Category: CategoryGameplay, Type: "int", Default: "16",
		Min: intPtr(0), Max: intPtr(1000),
		Label:       "Spawn-Schutzradius",
		Description: "Radius in Blöcken um den Welt-Spawn, den nur Operatoren bearbeiten dürfen (0 = aus).",
	},

	// --- World ---
	{
		Key: "level-name", Category: CategoryWorld, Type: "string", Default: "world",
		Label:       "Weltname",
		Description: "Ordnername der Hauptwelt im Instanzverzeichnis.",
	},
	{
		Key: "level-seed", Category: CategoryWorld, Type: "string", Default: "",
		Label:       "Welt-Seed",
		Description: "Startwert für den Weltgenerator (leer für zufälligen Seed).",
	},
	{
		Key: "level-type", Category: CategoryWorld, Type: "enum", Default: "minecraft:normal",
		Options:     []string{"minecraft:normal", "minecraft:flat", "minecraft:large_biomes", "minecraft:amplified", "minecraft:single_biome_surface"},
		Label:       "Welttyp",
		Description: "Preset für die Landschaftsgenerierung neuer Chunks.",
	},
	{
		Key: "generate-structures", Category: CategoryWorld, Type: "bool", Default: "true",
		Label:       "Strukturen generieren",
		Description: "Erzeugt Dörfer, Tempel, Festungen und weitere Bauwerke.",
	},
	{
		Key: "max-world-size", Category: CategoryWorld, Type: "int", Default: "29999984",
		Min: intPtr(1), Max: intPtr(29999984),
		Label:       "Maximale Weltgröße",
		Description: "Maximaler Radius der Weltgrenze in Blöcken.",
	},
	{
		Key: "generator-settings", Category: CategoryWorld, Type: "string", Default: "{}",
		Label:       "Generator-Einstellungen",
		Description: "Optionale JSON-Konfiguration für benutzerdefinierte Weltgeneratoren.",
	},

	// --- Network ---
	{
		Key: "server-port", Category: CategoryNetwork, Type: "int", Default: "25565",
		Min: intPtr(1024), Max: intPtr(65535),
		Label:       "Server-Port",
		Description: "TCP-Port, auf dem Minecraft-Clients verbinden.",
	},
	{
		Key: "server-ip", Category: CategoryNetwork, Type: "string", Default: "",
		Label:       "Server-IP-Bindung",
		Description: "Optionale lokale IP-Adresse (leer lassen für alle Schnittstellen).",
	},
	{
		Key: "motd", Category: CategoryNetwork, Type: "string", Default: "A RedBerry Minecraft Server",
		Label:       "MOTD (Serverbeschreibung)",
		Description: "Nachricht, die in der Serverliste der Spieler angezeigt wird.",
	},
	{
		Key: "max-players", Category: CategoryNetwork, Type: "int", Default: "20",
		Min: intPtr(1), Max: intPtr(1000),
		Label:       "Maximale Spieleranzahl",
		Description: "Wie viele Spieler gleichzeitig auf dem Server spielen können.",
	},
	{
		Key: "enable-status", Category: CategoryNetwork, Type: "bool", Default: "true",
		Label:       "Serverstatus anzeigen",
		Description: "Zeigt den Server in der Client-Serverliste als online an.",
	},
	{
		Key: "enable-query", Category: CategoryNetwork, Type: "bool", Default: "false",
		Label:       "GameSpy4-Query aktivieren",
		Description: "Aktiviert das UDP-Query-Protokoll für externe Server-Abfragen.",
	},
	{
		Key: "query.port", Category: CategoryNetwork, Type: "int", Default: "25565",
		Min: intPtr(1024), Max: intPtr(65535),
		Label:       "Query-Port",
		Description: "UDP-Port für Query-Anfragen.",
	},
	{
		Key: "enable-rcon", Category: CategoryNetwork, Type: "bool", Default: "false",
		Label:       "RCON aktivieren",
		Description: "Aktiviert den Fernzugriff über das RCON-Protokoll.",
	},
	{
		Key: "rcon.port", Category: CategoryNetwork, Type: "int", Default: "25575",
		Min: intPtr(1024), Max: intPtr(65535),
		Label:       "RCON-Port",
		Description: "TCP-Port für RCON-Verbindungen.",
	},
	{
		Key: "rcon.password", Category: CategoryNetwork, Type: "string", Default: "",
		Label:       "RCON-Passwort",
		Description: "Passwort für den RCON-Fernzugriff.",
	},
	{
		Key: "network-compression-threshold", Category: CategoryNetwork, Type: "int", Default: "256",
		Min: intPtr(-1), Max: intPtr(65535),
		Label:       "Kompressionsschwelle (Bytes)",
		Description: "Komprimiert Netzwerkpakete ab dieser Größe (-1 = deaktiviert).",
	},
	{
		Key: "rate-limit", Category: CategoryNetwork, Type: "int", Default: "0",
		Min: intPtr(0), Max: intPtr(10000),
		Label:       "Paket-Ratenlimit",
		Description: "Maximale Pakete pro Sekunde pro Spieler vor Kick (0 = aus).",
	},
	{
		Key: "prevent-proxy-connections", Category: CategoryNetwork, Type: "bool", Default: "false",
		Label:       "Proxy-Verbindungen blockieren",
		Description: "Trennt Spieler, wenn ihre IP von der Mojang-Authentifizierung abweicht.",
	},

	// --- Security ---
	{
		Key: "online-mode", Category: CategorySecurity, Type: "bool", Default: "true",
		Label:       "Online-Modus (Mojang-Auth)",
		Description: "Prüft Spieler-Accounts gegen die offiziellen Minecraft-Server.",
	},
	{
		Key: "white-list", Category: CategorySecurity, Type: "bool", Default: "false",
		Label:       "Whitelist aktivieren",
		Description: "Nur Spieler auf der Whitelist dürfen dem Server beitreten.",
	},
	{
		Key: "enforce-whitelist", Category: CategorySecurity, Type: "bool", Default: "false",
		Label:       "Whitelist sofort durchsetzen",
		Description: "Kickt nicht gelistete Spieler sofort beim Neuladen der Whitelist.",
	},
	{
		Key: "enforce-secure-profile", Category: CategorySecurity, Type: "bool", Default: "true",
		Label:       "Signierte Chat-Profile erzwingen",
		Description: "Erfordert einen von Mojang signierten öffentlichen Schlüssel für den Chat.",
	},
	{
		Key: "op-permission-level", Category: CategorySecurity, Type: "int", Default: "4",
		Min: intPtr(1), Max: intPtr(4),
		Label:       "Standard-Operator-Stufe",
		Description: "Berechtigungsstufe (1–4) für neue Operatoren.",
	},
	{
		Key: "function-permission-level", Category: CategorySecurity, Type: "int", Default: "2",
		Min: intPtr(1), Max: intPtr(4),
		Label:       "Funktions-Berechtigungsstufe",
		Description: "Berechtigungsstufe (1–4) für Datapack-Funktionen.",
	},
	{
		Key: "hide-online-players", Category: CategorySecurity, Type: "bool", Default: "false",
		Label:       "Spielerliste verbergen",
		Description: "Verbirgt die Namen eingeloggter Spieler in Status-Pings.",
	},
	{
		Key: "log-ips", Category: CategorySecurity, Type: "bool", Default: "true",
		Label:       "IP-Adressen protokollieren",
		Description: "Schreibt Spieler-IP-Adressen in das Server-Log.",
	},

	// --- Performance ---
	{
		Key: "view-distance", Category: CategoryPerformance, Type: "int", Default: "10",
		Min: intPtr(3), Max: intPtr(32),
		Label:       "Sichtweite (Chunks)",
		Description: "Anzahl der geladenen Chunks um jeden Spieler (für Raspberry Pi empfohlen: 6–10).",
	},
	{
		Key: "simulation-distance", Category: CategoryPerformance, Type: "int", Default: "8",
		Min: intPtr(3), Max: intPtr(32),
		Label:       "Simulationsdistanz (Chunks)",
		Description: "Reichweite für aktive Entitäten und Redstone-Ticks (für Raspberry Pi empfohlen: 6–8).",
	},
	{
		Key: "entity-broadcast-range-percentage", Category: CategoryPerformance, Type: "int", Default: "100",
		Min: intPtr(10), Max: intPtr(1000),
		Label:       "Entitäten-Sichtbereich (%)",
		Description: "Prozentuale Distanz, ab der Entitäten an Clients gesendet werden.",
	},
	{
		Key: "max-tick-time", Category: CategoryPerformance, Type: "int", Default: "60000",
		Min: intPtr(-1), Max: intPtr(600000),
		Label:       "Maximale Tick-Zeit (ms)",
		Description: "Watchdog-Timeout für hängende Server-Ticks (-1 = deaktiviert).",
	},
	{
		Key: "max-chained-neighbor-updates", Category: CategoryPerformance, Type: "int", Default: "1000000",
		Min: intPtr(0), Max: intPtr(10000000),
		Label:       "Max. Nachbar-Updates",
		Description: "Begrenzt verkettete Block-Updates zum Schutz vor Lag-Maschinen.",
	},
	{
		Key: "sync-chunk-writes", Category: CategoryPerformance, Type: "bool", Default: "true",
		Label:       "Synchrone Chunk-Schreibvorgänge",
		Description: "Schreibt Chunks synchron auf Datenträger (sicherer gegen Datenverlust).",
	},
	{
		Key: "use-native-transport", Category: CategoryPerformance, Type: "bool", Default: "true",
		Label:       "Linux Native Transport (epoll)",
		Description: "Nutzt Linux-epoll für effizienteren Netzwerk-I/O auf dem Raspberry Pi.",
	},
	{
		Key: "pause-when-empty-seconds", Category: CategoryPerformance, Type: "int", Default: "60",
		Min: intPtr(0), Max: intPtr(86400),
		Label:       "Leerlauf-Pause (Sekunden)",
		Description: "Pausiert Welt-Ticks nach dieser Zeit ohne Spieler (0 = aus, ab MC 1.21.2).",
	},

	// --- Advanced ---
	{
		Key: "broadcast-console-to-ops", Category: CategoryAdvanced, Type: "bool", Default: "true",
		Label:       "Konsole an Operatoren senden",
		Description: "Sendet Ausgaben von Konsolenbefehlen an alle eingeloggten Operatoren.",
	},
	{
		Key: "broadcast-rcon-to-ops", Category: CategoryAdvanced, Type: "bool", Default: "true",
		Label:       "RCON an Operatoren senden",
		Description: "Sendet Ausgaben von RCON-Befehlen an alle eingeloggten Operatoren.",
	},
	{
		Key: "player-idle-timeout", Category: CategoryAdvanced, Type: "int", Default: "0",
		Min: intPtr(0), Max: intPtr(1440),
		Label:       "AFK-Timeout (Minuten)",
		Description: "Kickt inaktive Spieler nach dieser Zeit in Minuten (0 = deaktiviert).",
	},
	{
		Key: "resource-pack", Category: CategoryAdvanced, Type: "string", Default: "",
		Label:       "Resource-Pack-URL",
		Description: "Direkte Download-URL für ein Server-Resource-Pack.",
	},
	{
		Key: "resource-pack-sha1", Category: CategoryAdvanced, Type: "string", Default: "",
		Label:       "Resource-Pack SHA-1",
		Description: "Optionale SHA-1-Prüfsumme zur Verifizierung des Resource-Packs.",
	},
	{
		Key: "require-resource-pack", Category: CategoryAdvanced, Type: "bool", Default: "false",
		Label:       "Resource-Pack verpflichtend",
		Description: "Trennt Spieler, die das Server-Resource-Pack ablehnen.",
	},
	{
		Key: "resource-pack-prompt", Category: CategoryAdvanced, Type: "string", Default: "",
		Label:       "Resource-Pack-Hinweis",
		Description: "Benutzerdefinierte Nachricht bei der Resource-Pack-Abfrage.",
	},
	{
		Key: "enable-jmx-monitoring", Category: CategoryAdvanced, Type: "bool", Default: "false",
		Label:       "JMX-Monitoring aktivieren",
		Description: "Stellt JVM-Tick-Metriken über JMX bereit.",
	},
	{
		Key: "region-file-compression", Category: CategoryAdvanced, Type: "enum", Default: "deflate",
		Options:     []string{"deflate", "lz4", "none"},
		Label:       "Region-Dateikompression",
		Description: "Kompressionsverfahren für gespeicherte Welt-Chunks.",
	},
}

var catalogByKey map[string]PropertySchema

func init() {
	catalogByKey = make(map[string]PropertySchema, len(propertiesCatalog))
	for _, p := range propertiesCatalog {
		catalogByKey[p.Key] = p
	}
}

// PropertiesSchema returns a copy of the complete standard Minecraft server.properties catalog.
func PropertiesSchema() []PropertySchema {
	out := make([]PropertySchema, len(propertiesCatalog))
	copy(out, propertiesCatalog)
	return out
}

// ReadProperties parses a server.properties file into a key/value map.
// If the file does not exist, an empty map is returned without error.
func ReadProperties(path string) (map[string]string, error) {
	f, err := os.Open(path)
	if err != nil {
		if os.IsNotExist(err) {
			return map[string]string{}, nil
		}
		return nil, fmt.Errorf("open server.properties: %w", err)
	}
	defer f.Close()

	props := make(map[string]string)
	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") || strings.HasPrefix(line, "!") {
			continue
		}
		idx := strings.IndexByte(line, '=')
		if idx <= 0 {
			continue
		}
		key := strings.TrimSpace(line[:idx])
		val := unescapePropertyValue(strings.TrimSpace(line[idx+1:]))
		props[key] = val
	}
	if err := scanner.Err(); err != nil {
		return nil, fmt.Errorf("read server.properties: %w", err)
	}
	return props, nil
}

// ReadPropertiesWithDefaults reads server.properties and fills in schema defaults for missing keys.
func ReadPropertiesWithDefaults(path string) (map[string]string, error) {
	existing, err := ReadProperties(path)
	if err != nil {
		return nil, err
	}
	merged := make(map[string]string, len(propertiesCatalog)+len(existing))
	for _, schema := range propertiesCatalog {
		merged[schema.Key] = schema.Default
	}
	for k, v := range existing {
		merged[k] = v
	}
	return merged, nil
}

// ValidateProperties validates a map of server.properties updates against the schema
// and prevents newline/control character injection.
func ValidateProperties(updates map[string]string) error {
	for k, v := range updates {
		if strings.TrimSpace(k) == "" || strings.ContainsAny(k, "=\r\n \t") {
			return fmt.Errorf("ungültiger Eigenschaftsschlüssel %q", k)
		}
		if strings.ContainsAny(v, "\r\n") {
			return fmt.Errorf("ungültiger Zeilenumbruch im Wert für %q", k)
		}

		schema, known := catalogByKey[k]
		if !known {
			continue
		}

		switch schema.Type {
		case "bool":
			if v != "true" && v != "false" {
				return fmt.Errorf("%q muss 'true' oder 'false' sein", k)
			}
		case "int":
			n, err := strconv.Atoi(v)
			if err != nil {
				return fmt.Errorf("%q muss eine ganze Zahl sein", k)
			}
			if schema.Min != nil && n < *schema.Min {
				return fmt.Errorf("%q muss mindestens %d sein", k, *schema.Min)
			}
			if schema.Max != nil && n > *schema.Max {
				return fmt.Errorf("%q darf höchstens %d sein", k, *schema.Max)
			}
		case "enum":
			valid := false
			for _, opt := range schema.Options {
				if v == opt {
					valid = true
					break
				}
			}
			if !valid {
				return fmt.Errorf("%q muss einer der Werte [%s] sein", k, strings.Join(schema.Options, ", "))
			}
		}
	}
	return nil
}

// WriteProperties performs a lossless atomic update of server.properties,
// preserving existing comments, key ordering, and custom/unknown keys.
func WriteProperties(path string, updates map[string]string) error {
	if err := ValidateProperties(updates); err != nil {
		return err
	}

	remaining := make(map[string]string, len(updates))
	for k, v := range updates {
		remaining[k] = v
	}

	var lines []string
	if f, err := os.Open(path); err == nil {
		scanner := bufio.NewScanner(f)
		for scanner.Scan() {
			raw := scanner.Text()
			trimmed := strings.TrimSpace(raw)
			if trimmed == "" || strings.HasPrefix(trimmed, "#") || strings.HasPrefix(trimmed, "!") {
				lines = append(lines, raw)
				continue
			}
			idx := strings.IndexByte(raw, '=')
			if idx <= 0 {
				lines = append(lines, raw)
				continue
			}
			key := strings.TrimSpace(raw[:idx])
			if newVal, ok := remaining[key]; ok {
				lines = append(lines, fmt.Sprintf("%s=%s", key, escapePropertyValue(newVal)))
				delete(remaining, key)
			} else {
				lines = append(lines, raw)
			}
		}
		scanErr := scanner.Err()
		_ = f.Close()
		if scanErr != nil {
			return fmt.Errorf("read existing server.properties: %w", scanErr)
		}
	} else if !os.IsNotExist(err) {
		return fmt.Errorf("open existing server.properties: %w", err)
	} else {
		lines = append(lines, "#Minecraft server properties", "#Managed by RedBerry")
	}

	if len(remaining) > 0 {
		keys := make([]string, 0, len(remaining))
		for k := range remaining {
			keys = append(keys, k)
		}
		sort.Strings(keys)
		for _, k := range keys {
			lines = append(lines, fmt.Sprintf("%s=%s", k, escapePropertyValue(remaining[k])))
		}
	}

	content := strings.Join(lines, "\n") + "\n"
	return atomicWriteFile(path, []byte(content), 0o640)
}

func escapePropertyValue(v string) string {
	// Java .properties escapes backslashes and colons in values like "minecraft:normal".
	v = strings.ReplaceAll(v, `\`, `\\`)
	v = strings.ReplaceAll(v, ":", `\:`)
	return v
}

func unescapePropertyValue(v string) string {
	v = strings.ReplaceAll(v, `\:`, ":")
	v = strings.ReplaceAll(v, `\=`, "=")
	v = strings.ReplaceAll(v, `\\`, `\`)
	return v
}

func atomicWriteFile(path string, data []byte, perm os.FileMode) error {
	dir := filepath.Dir(path)
	if err := os.MkdirAll(dir, 0o750); err != nil {
		return fmt.Errorf("create parent dir: %w", err)
	}

	tmp, err := os.CreateTemp(dir, ".redberry-tmp-*")
	if err != nil {
		return fmt.Errorf("create temp file: %w", err)
	}
	tmpPath := tmp.Name()
	cleanup := true
	defer func() {
		_ = tmp.Close()
		if cleanup {
			_ = os.Remove(tmpPath)
		}
	}()

	if _, err := tmp.Write(data); err != nil {
		return fmt.Errorf("write temp file: %w", err)
	}
	if err := tmp.Sync(); err != nil {
		return fmt.Errorf("sync temp file: %w", err)
	}
	if err := tmp.Close(); err != nil {
		return fmt.Errorf("close temp file: %w", err)
	}
	if err := os.Chmod(tmpPath, perm); err != nil {
		return fmt.Errorf("chmod temp file: %w", err)
	}
	if err := os.Rename(tmpPath, path); err != nil {
		return fmt.Errorf("rename temp file: %w", err)
	}
	cleanup = false
	return nil
}
