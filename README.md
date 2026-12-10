# RedBerry

**Open-Source Raspberry Pi Minecraft Server Software** — flash the SD card, boot, and play.

RedBerry turns your Raspberry Pi (Pi 4 / Pi 5, 64-bit) into a modern, lightweight Minecraft host with multi-instance management, real-time performance monitoring, a complete server configuration editor, safe 1-click OTA updates, and an accessible web admin panel (Light & Dark mode, WCAG 2.2 AA, English & German).

## Quick Start (3 Steps)

1. **Download the RedBerry Image**  
   Grab the latest `redberry-vX.Y.Z-arm64.img.xz` file from the [GitHub Releases](https://github.com/patrickwahler/redberry/releases/latest) page.
2. **Flash It to Your microSD Card**  
   Use [Raspberry Pi Imager](https://www.raspberrypi.com/software/) (*Operating System → Use custom*) or [balenaEtcher](https://etcher.balena.io/) to flash the `.img.xz` image onto your microSD card (32 GB+ A2 recommended).
3. **Boot Your Raspberry Pi & Open RedBerry**  
   Insert the microSD card into your Raspberry Pi, connect Ethernet and power, and wait ~1–2 minutes for first boot. Then open **`http://redberry.local`** or **`http://<raspberry-pi-ip>`** in your browser — no login required initially, so you can create and start your first Minecraft server right away.

## Features

- **Plug & Play SD Card Image (`.img.xz`)**: Flash directly with Raspberry Pi Imager and open `http://redberry.local` (or your Pi's IP address).
- **Ultra-Low Memory Footprint**: Single static Go binary (~20 MB RAM), leaving maximum memory for your Minecraft worlds.
- **Vanilla & PaperMC**: Automatically fetches the latest official releases right from the web UI.
- **Multi-Instance & RAM Guard**: Run multiple Minecraft servers simultaneously on separate ports with built-in RAM overload protection.
- **Complete Minecraft Configuration**: Searchable editor for all 54 `server.properties`, Ops, Whitelist, Bans, JVM flags, live console, and backups.
- **Opt-In Authentication**: Zero-friction start on your local network without a password; enable username & password protection (Argon2id) anytime in Settings.
- **Data-Safe OTA Updates**: Strict separation between application files (`/opt/redberry`) and persistent user data (`/var/lib/redberry`) with automatic health-check rollback.
- **Modern & Accessible**: Responsive design, Light & Dark mode, bilingual Admin UI (**English & German**), W3C & WCAG 2.2 AA compliant, zero inline CSS/JS.

## Repository Structure

- [`backend/`](./backend) — Go daemon, REST/SSE API, SQLite persistence, process & RAM manager, OTA self-updater
- [`frontend/`](./frontend) — Accessible Admin Web UI (Preact + TypeScript + external CSS, EN/DE), embedded into the Go binary
- [`pi-image/`](./pi-image) — Reproducible `pi-gen` configuration, hardened `systemd` units, Avahi mDNS (`redberry.local`), and local Docker build script for `.img.xz`
- [`website/`](./website) — Public documentation, hardware checklist, SD-card flashing guide, and download website (Astro)

## Local Development

### Prerequisites
- Go 1.22+
- Node.js 20+ & npm
- Optional: Java 21+ (to run actual Minecraft instances locally) & Docker (to build the `.img.xz` locally)

### Run Locally
```bash
# 1. Build the Admin Web UI (embedded into backend/internal/webui/dist)
cd frontend && npm install && npm run build

# 2. Start the RedBerry daemon (using local ./data directory)
cd ../backend && go run ./cmd/redberry --data-dir ../data --addr :8080
```

Open `http://localhost:8080` in your browser.

### Cross-Compile for Raspberry Pi (ARM64)
```bash
cd backend
GOOS=linux GOARCH=arm64 CGO_ENABLED=0 go build -o ../dist/redberry-linux-arm64 ./cmd/redberry
```

## License

Released under the [MIT License](./LICENSE).
