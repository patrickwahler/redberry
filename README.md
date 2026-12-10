# RedBerry

**Open-Source Raspberry Pi Minecraft Server Software** — SD-Karte flashen, starten, spielen.

RedBerry verwandelt deinen Raspberry Pi (Pi 4 / Pi 5, 64-Bit) in einen modernen, ressourcenschonenden Minecraft-Host mit Multi-Instanz-Verwaltung, Echtzeit-Performance-Monitor, vollständigem Einstellungs-Editor, sicherem 1-Klick-OTA-Update und barrierefreier Web-Oberfläche (Light & Dark Mode, WCAG 2.2 AA).

## Features

- **Plug & Play SD-Karten-Image (`.img.xz`)**: Direkt mit dem Raspberry Pi Imager flashen und unter `http://redberry.local` (oder per IP) aufrufen.
- **Minimaler RAM-Verbrauch**: Statisches Go-Binary (~20 MB RAM), damit maximaler Arbeitsspeicher für deine Minecraft-Welten bleibt.
- **Vanilla & PaperMC**: Automatischer Download der aktuellsten offiziellen Releases direkt im Browser.
- **Multi-Instanz & RAM-Guard**: Mehrere Minecraft-Server parallel auf eigenen Ports betreiben — inkl. automatischem RAM-Schutz vor Überlastung.
- **Alle Minecraft-Einstellungen**: Vollständiger, durchsuchbarer Editor für `server.properties`, Ops, Whitelist, Bans, JVM-Flags, Live-Konsole und Backups.
- **Opt-In Authentifizierung**: Startet im Heimnetz ohne Passwort-Hürde; Benutzername & Passwort jederzeit aktivierbar (Argon2id).
- **Datenverlustfreie Updates (OTA)**: Strikte Trennung zwischen Software (`/opt/redberry`) und Nutzerdaten (`/var/lib/redberry`) inkl. automatischem Rollback.
- **Barrierefrei & Modern**: Responsive Design, Light & Dark Mode, W3C- & WCAG-2.2-AA-konform.

## Projektstruktur

- [`backend/`](./backend) — Go-Daemon, REST/WebSocket-API, SQLite, Prozess- & RAM-Manager, OTA-Updater
- [`frontend/`](./frontend) — Barrierefreies Admin-Web-UI (TypeScript + Vite + externes CSS), eingebettet im Backend
- [`pi-image/`](./pi-image) — Reproduzierbare `pi-gen`-Konfiguration, `systemd`-Units & Docker-Build-Skript für die `.img.xz`-Datei
- [`website/`](./website) — Produkt-, Hardware- & Schritt-für-Schritt-Anleitungs-Webseite (Astro)

## Lokale Entwicklung

### Voraussetzungen
- Go 1.22+
- Node.js 20+ & npm
- Optional: Java 21+ (zum lokalen Starten echter Minecraft-Instanzen) & Docker (für den `.img`-Build)

### Starten
```bash
# 1. Frontend bauen (wird ins Backend eingebettet)
cd frontend && npm install && npm run build

# 2. Backend starten (lokaler Datenordner ./data)
cd ../backend && go run ./cmd/redberry --data-dir ../data --addr :8080
```

Anschließend im Browser `http://localhost:8080` öffnen.

### Cross-Compile für Raspberry Pi (ARM64)
```bash
cd backend
GOOS=linux GOARCH=arm64 CGO_ENABLED=0 go build -o ../dist/redberry-linux-arm64 ./cmd/redberry
```

## Lizenz

Veröffentlicht unter der [MIT-Lizenz](./LICENSE).
