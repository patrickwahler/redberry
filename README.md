<div align="center">

<img src="frontend/public/favicon.svg" alt="RedBerry Logo" width="84" height="84" />

# RedBerry

**Open-Source Raspberry Pi Minecraft Server OS & Manager**  
*Flash the SD card. Boot your Raspberry Pi. Play Minecraft.*

[![Latest Release](https://img.shields.io/github/v/release/patrickwahler/redberry?style=for-the-badge&color=b8143a&label=Download%20.img.xz)](https://github.com/patrickwahler/redberry/releases/latest)
[![CI Status](https://img.shields.io/github/actions/workflow/status/patrickwahler/redberry/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/patrickwahler/redberry/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](./LICENSE)
[![Platform](https://img.shields.io/badge/Raspberry%20Pi-64--bit%20ARM64-C51A4A?style=for-the-badge&logo=raspberrypi&logoColor=white)](#minimum--recommended-hardware)
[![WCAG 2.2 AA](https://img.shields.io/badge/Accessibility-WCAG%202.2%20AA-116b3a?style=for-the-badge)](#features)
[![Support on Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20bitekenny-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/bitekenny)

</div>

---

RedBerry turns your Raspberry Pi (Pi 4 / Pi 5, 64-bit) into a fast, low-overhead Minecraft host with multi-instance management, live performance telemetry, Raspberry Pi-tuned defaults, automatic Java 21/25 provisioning, safe 1-click OTA updates, and an accessible web admin panel (**Light & Dark mode**, **English & German**).

---

## Quick Start (3 Steps)

<table>
  <tr>
    <td align="center" width="33%" valign="top">
      <img src="https://cdn.simpleicons.org/github/b8143a" alt="GitHub" width="40" height="40" /><br /><br />
      <strong>1. Download the Image</strong><br /><br />
      Download the latest <code>redberry-vX.Y.Z-arm64.img.xz</code> file from <a href="https://github.com/patrickwahler/redberry/releases/latest"><strong>GitHub Releases</strong></a>.
    </td>
    <td align="center" width="33%" valign="top">
      <img src="docs/assets/sd-card.svg" alt="microSD Card" width="40" height="40" /><br /><br />
      <strong>2. Flash to microSD Card</strong><br /><br />
      Flash the <code>.img.xz</code> file onto a 32 GB+ A2 microSD card using <a href="https://www.raspberrypi.com/software/"><strong>Raspberry Pi Imager</strong></a> (<em>Use custom</em>) or <a href="https://etcher.balena.io/"><strong>balenaEtcher</strong></a>.
    </td>
    <td align="center" width="33%" valign="top">
      <img src="https://cdn.simpleicons.org/raspberrypi/C51A4A" alt="Raspberry Pi" width="40" height="40" /><br /><br />
      <strong>3. Boot &amp; Open RedBerry</strong><br /><br />
      Insert the SD card, connect Ethernet &amp; power, wait ~1–2 min, and open <a href="http://redberry.local"><code>http://redberry.local</code></a> or <code>http://&lt;pi-ip&gt;</code>. No login required initially!
    </td>
  </tr>
</table>

> **Tip:** Once flashed, you **never need to re-flash your SD card** for RedBerry updates — install future releases with **1 click** directly inside **Settings & Updates (OTA)** while keeping all worlds and configs intact in `/var/lib/redberry`.

---

## Minimum & Recommended Hardware

Running modern Minecraft servers (`1.21.x` / `26.x`) requires a **64-bit ARM Raspberry Pi** with fast storage and adequate RAM.

| Component | Minimum (1 Small Server) | Recommended (1–3 Smooth Servers) | Links* |
| :--- | :--- | :--- | :--- |
| **Board** | **Raspberry Pi 4 Model B (4 GB RAM)** | **Raspberry Pi 5 (8 GB RAM)** | [Buy Raspberry Pi 5 (8 GB)](https://www.amazon.de/s?k=Raspberry+Pi+5+8GB&tag=YOUR-AFFILIATE-TAG) |
| **microSD Card** | 32 GB UHS-I (Class 10 / A1) | 64 GB+ **Application Class A2** (e.g. SanDisk Extreme) | [Buy SanDisk Extreme A2](https://www.amazon.de/s?k=SanDisk+Extreme+64GB+A2+microSD&tag=YOUR-AFFILIATE-TAG) |
| **Power Supply** | Official 15 W USB-C PSU (Pi 4) | Official **27 W USB-C PD PSU** (Pi 5) | [Buy Official 27 W PSU](https://www.amazon.de/s?k=Raspberry+Pi+5+27W+USB-C+Netzteil&tag=YOUR-AFFILIATE-TAG) |
| **Cooling** | Passive heatsink case | **Official Active Cooler** (prevents thermal throttling) | [Buy Active Cooler](https://www.amazon.de/s?k=Raspberry+Pi+5+Active+Cooler&tag=YOUR-AFFILIATE-TAG) |
| **Network** | Wi-Fi 5 | **Gigabit Ethernet (Cat 6)** for lowest ping | [Buy Cat 6 Ethernet Cable](https://www.amazon.de/s?k=Cat6+Ethernet+Kabel&tag=YOUR-AFFILIATE-TAG) |

<sub>*Transparency note: Links marked with <code>tag=YOUR-AFFILIATE-TAG</code> are prepared for affiliate recommendations that help support free open-source development at no extra cost to you. Raspberry Pi 3 / Zero models are <strong>not</strong> recommended due to limited RAM and CPU performance.</sub>

---

## Raspberry Pi Optimized Default Settings

Modern Minecraft defaults (such as `view-distance=10` and `simulation-distance=10`) can saturate a Raspberry Pi's CPU during chunk generation. Every new RedBerry instance is automatically pre-configured with balanced Raspberry Pi defaults (all editable anytime in **Server Settings**):

| Setting | RedBerry Default | Vanilla Default | Why It Matters on Raspberry Pi |
| :--- | :---: | :---: | :--- |
| **Engine** | **PaperMC** *(recommended)* | Vanilla | 2–3× lower CPU usage & smoother TPS while staying 100% compatible with Vanilla Minecraft clients. |
| **RAM Allocation** | **2048 MB** *(1024 MB on ≤ 2 GB hosts)* | 1024 MB | Prevents constant GC pauses on modern `1.21.x` / `26.x` worlds. |
| `view-distance` | **`8`** | `10` | Cuts loaded chunks per player by ~35% with minimal visual difference. |
| `simulation-distance` | **`6`** | `10` | Cuts active ticked chunks by **~60%**, dramatically lowering CPU load & heat. |
| `sync-chunk-writes` | **`false`** | `true` | Prevents synchronous microSD I/O stalls during world saves. |
| `entity-broadcast-range-percentage` | **`75`** | `100` | Reduces entity packet overhead for smoother multiplayer. |
| `max-players` | **`10`** | `20` | Realistic concurrency cap for ARM single-board computers. |
| `white-list` / `enforce-whitelist` | **`false`** | `true` *(26.x+)* | Allows players on your network to join immediately; toggle live anytime in **Players & Lists → Whitelist**. |
| **JVM Flags** | **Aikar's G1GC** | Default JVM | Tuned garbage collection flags to eliminate lag spikes. |
| **Java Runtime** | **Auto (Java 21 & 25 LTS)** | Manual | Automatically downloads verified Eclipse Temurin Java 25 JRE for Minecraft `26.x+`. |

---

## Features

- **Ultra-Low Memory Footprint**: Single static Go binary (~20 MB RAM), leaving maximum memory for your Minecraft worlds.
- **Vanilla & PaperMC (Fill v3)**: Automatically fetches the latest official releases with SHA1/SHA256 verification.
- **Automatic Java 21 / 25 Provisioning**: Detects the required Java LTS version per Minecraft release and installs Eclipse Temurin automatically when needed.
- **Multi-Instance & RAM Guard**: Run multiple Minecraft servers simultaneously on separate ports with built-in RAM overload protection.
- **Complete Minecraft Configuration**: Searchable editor for all 54 `server.properties`, Ops, live Whitelist toggle, Bans, JVM flags, live SSE console, and `.tar.gz` backups.
- **Opt-In Authentication**: Zero-friction start on your local network without a password; enable username & password protection (Argon2id) anytime in Settings.
- **Data-Safe 1-Click OTA Updates**: Strict separation between application files (`/opt/redberry`) and persistent user data (`/var/lib/redberry`) with automatic health-check rollback.
- **Modern & Accessible**: Responsive design, Light & Dark mode, bilingual Admin UI (**English & German**), W3C & WCAG 2.2 AA compliant, zero inline CSS/JS.

---

## Repository Structure

- [`backend/`](./backend) — Go daemon, REST/SSE API, SQLite persistence, process & RAM manager, auto-Java manager, OTA self-updater
- [`frontend/`](./frontend) — Accessible Admin Web UI (Preact + TypeScript + external CSS, EN/DE), embedded into the Go binary
- [`pi-image/`](./pi-image) — Reproducible `pi-gen` (Debian Trixie 64-bit) configuration, hardened `systemd` units, Avahi mDNS (`redberry.local`), and local Docker build script
- [`website/`](./website) — Public documentation, hardware checklist, SD-card flashing guide, and download website (Astro)

---

## Local Development

### Prerequisites
- Go 1.22+
- Node.js 20+ & npm
- Optional: Java 21/25 (to run actual Minecraft instances locally) & Docker (to build the `.img.xz` locally)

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

---

## Support & Credits

Created by **[bitekenny](https://bitekenny.com/)** — 100% free and open source under the [MIT License](./LICENSE).

If RedBerry helps you run your Minecraft server on a Raspberry Pi, consider supporting further development:

[![Support on Ko-fi](https://img.shields.io/badge/Support%20on%20Ko--fi-bitekenny-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/bitekenny)
[![Website](https://img.shields.io/badge/Website-bitekenny.com-14171f?style=for-the-badge)](https://bitekenny.com/)
