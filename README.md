<div align="center">

<img src="docs/assets/redberry-logo.png" alt="RedBerry Logo" width="96" height="96" />

# RedBerry

**Open-source Raspberry Pi Minecraft server OS & web manager (`arm64` `.img.xz`)**

[![Latest Release](https://img.shields.io/github/v/release/patrickwahler/redberry?style=for-the-badge&color=b8143a&label=Download%20.img.xz)](https://github.com/patrickwahler/redberry/releases/latest)
[![CI Status](https://img.shields.io/github/actions/workflow/status/patrickwahler/redberry/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/patrickwahler/redberry/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](./LICENSE)
[![Platform](https://img.shields.io/badge/Raspberry%20Pi-64--bit%20ARM64-C51A4A?style=for-the-badge&logo=raspberrypi&logoColor=white)](#hardware)
[![Support on Ko-fi](https://img.shields.io/badge/Ko--fi-bitekenny-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/bitekenny)

</div>

---

**RedBerry** is a free, open-source **Minecraft server software and ready-to-flash operating system image for Raspberry Pi 4 and Raspberry Pi 5 (64-bit ARM64)**. Instead of manually configuring Linux, Docker, SSH, Java versions, or `server.properties`, you flash a single `.img.xz` file onto a microSD card, boot your Raspberry Pi, and manage multiple **Vanilla** and **PaperMC** Minecraft servers (including Minecraft `1.21.x` and `26.x`) from a lightweight web interface (~20 MB RAM) at `http://redberry.local`.

I built RedBerry because I wanted a straightforward way to host one or more Minecraft servers at home on a Raspberry Pi with live CPU/RAM/temperature monitoring, safe 1-click updates, and sensible Pi-tuned defaults out of the box.

## Quick Start (3 Steps)

<p align="center">
  <img src="docs/assets/quickstart-banner.svg" alt="RedBerry 3-Step Quick Start: 1. Download redberry-arm64.img.xz, 2. Flash microSD with Pi Imager or balenaEtcher, 3. Boot Raspberry Pi and open http://redberry.local" width="838" height="290" />
</p>

<table>
  <tr>
    <td align="center" width="33%" valign="top">
      <img src="https://cdn.simpleicons.org/github/b8143a" alt="GitHub" width="40" height="40" /><br /><br />
      <strong>1. Download the image</strong><br /><br />
      Grab the latest <code>redberry-vX.Y.Z-arm64.img.xz</code> from <a href="https://github.com/patrickwahler/redberry/releases/latest"><strong>GitHub Releases</strong></a>.
    </td>
    <td align="center" width="33%" valign="top">
      <img src="docs/assets/sd-card.svg" alt="microSD Card" width="40" height="40" /><br /><br />
      <strong>2. Flash your microSD</strong><br /><br />
      Write the <code>.img.xz</code> file with <a href="https://www.raspberrypi.com/software/"><strong>Raspberry Pi Imager</strong></a> (<em>Use custom</em>) or <a href="https://etcher.balena.io/"><strong>balenaEtcher</strong></a>.
    </td>
    <td align="center" width="33%" valign="top">
      <img src="https://cdn.simpleicons.org/raspberrypi/C51A4A" alt="Raspberry Pi" width="40" height="40" /><br /><br />
      <strong>3. Boot &amp; open the panel</strong><br /><br />
      Plug in power and Ethernet, wait ~1-2 minutes, then open <a href="http://redberry.local"><code>http://redberry.local</code></a> or your Pi's IP. No login needed at first.
    </td>
  </tr>
</table>

> You don't have to re-flash your SD card for updates. Once RedBerry is running, install new versions with 1 click under **Settings & Updates (OTA)**. Your worlds, backups, and configs stay in `/var/lib/redberry`.

## Hardware Requirements (Raspberry Pi)

Modern Minecraft servers (`1.21.x` / `26.x`) need a **64-bit Raspberry Pi** with enough RAM and a fast A2 microSD card. Older Pi 3 or Zero boards do not have enough RAM or CPU headroom.

| Part | Minimum (1 server) | Recommended (1-3 servers) | Amazon Links* |
| :--- | :--- | :--- | :--- |
| **Board** | Raspberry Pi 5 (4 GB) / Pi 4 (4 GB) | **Raspberry Pi 5 (8 GB)** | [Pi 5 8 GB](https://link.amazon/B0g4JMyf1) · [Pi 5 4 GB](https://link.amazon/B00u4e0FR) |
| **Complete Starter Kit** | Pi 5 (4 GB) Starter Kit (case, cooler, 27 W PSU, SD) | **Pi 5 (8 GB) Kit** (case, active cooler, PSU) | [Pi 5 8 GB Kit](https://link.amazon/B053ELNme) · [Pi 5 Kit Alt.](https://link.amazon/B0hKsyYqI) · [Pi 5 4 GB Starter Kit](https://link.amazon/B0dHHiPEK) |
| **microSD Card** | 32 GB Class 10 / A1 | **SanDisk Extreme 64 GB A2** | [SanDisk Extreme 64 GB A2](https://link.amazon/B0cTwzG0Z) |
| **Power & Cooling** | Official 15 W / 27 W USB-C PSU + heatsink | **Official 27 W USB-C PSU + Active Cooler** *(included in starter kits above)* | Included in kits above |
| **Network** | Wi-Fi | **Gigabit Ethernet (Cat 6)** | Direct router connection |

<sub>*Affiliate links: Buying through these links does not cost extra and helps support RedBerry's free open-source development and test hardware.</sub>

## How RedBerry Compares to Other Minecraft Server Panels

| Feature | RedBerry | Crafty Controller | Pterodactyl | Manual Linux / Docker |
| :--- | :---: | :---: | :---: | :---: |
| **Ready-to-flash Raspberry Pi `.img.xz`** | Yes | No | No | No |
| **Panel RAM overhead** | **~20 MB** (Go binary) | ~150-300 MB (Python) | ~400+ MB (PHP/DB/Wings) | ~100+ MB (Docker) |
| **Setup time on Raspberry Pi** | **~5 min (flash & boot)** | ~20-40 min | ~60+ min | ~30-60 min |
| **Multi-instance + RAM Guard** | Yes | Yes | Yes | Manual |
| **Auto Java 21 & 25 LTS download** | Yes | Manual | Docker images | Manual |
| **1-click OTA update + rollback** | Yes | Container pull | Manual upgrade | Manual |
| **License** | MIT (100% Free) | Open Source | MIT | Varies |

## Default Settings (Tuned for Raspberry Pi)

Default Vanilla Minecraft (`view-distance=10`, `simulation-distance=10`) can max out a Raspberry Pi's CPU during chunk generation. RedBerry pre-configures balanced defaults for every new instance (all editable in **Server Settings**):

| Setting | RedBerry Default | Vanilla Default | Why |
| :--- | :---: | :---: | :--- |
| **Engine** | **PaperMC** | Vanilla | 2-3x lower CPU load on ARM64, fully compatible with standard Minecraft clients. |
| **RAM** | **2048 MB** *(1024 MB on <= 2 GB)* | 1024 MB | Avoids frequent GC pauses on `1.21.x` / `26.x`. |
| `view-distance` | `8` | `10` | Good balance between render distance and chunk load. |
| `simulation-distance` | `6` | `10` | Cuts active ticked chunks by ~60%. |
| `sync-chunk-writes` | `false` | `true` | Reduces microSD I/O stalls during world saves. |
| `entity-broadcast-range-percentage` | `75` | `100` | Lower entity network overhead. |
| `max-players` | `10` | `20` | Realistic concurrency cap for a home Pi server. |
| `white-list` / `enforce-whitelist` | `false` | `true` *(26.x+)* | Off by default so players on your LAN can join immediately; toggle live in **Players & Lists**. |
| **JVM Flags** | Aikar's G1GC | Default | Proven G1GC tuning for Minecraft servers. |
| **Java Runtime** | Auto (21 & 25 LTS) | Manual | Automatically downloads verified Eclipse Temurin Java 25 JRE for Minecraft `26.x+`. |

## Features

- **Multi-instance Minecraft hosting**: Run multiple worlds simultaneously on separate ports (`25565`, `25566`, ...) with emoji icons, custom notes/comments, and a built-in **RAM Guard** to prevent out-of-memory crashes.
- **5 Raspberry Pi Friendly Server Engines**: **PaperMC**, **Purpur**, **Leaf**, **Fabric** (great with lightweight performance mods like Lithium), and **Vanilla** — automatic download of official server JARs (including older releases, snapshots, pre-releases, and legacy Beta/Alpha) with hash verification. *(Want Bedrock players on console/mobile to join? Just add the **GeyserMC** plugin to a Paper or Purpur instance!)*
- **Live telemetry & console**: Real-time CPU, RAM, Raspberry Pi CPU temperature, disk usage, online player count, and live SSE server console.
- **Complete Minecraft configuration**: Searchable editor for all 54 `server.properties`, Ops (`ops.json`), live Whitelist toggle (`whitelist.json`), Bans (`banned-players.json`, `banned-ips.json`), and compressed `.tar.gz` world backups with restore.
- **Built-in Help & Wiki**: Searchable in-app documentation (English & German) covering Creative/Survival switching, seeds, performance tuning, ports, and console commands.
- **Optional password protection**: Open on your local network by default; enable Argon2id username/password login anytime in Settings.
- **Data-safe OTA updates**: Strict split between `/opt/redberry` (app) and `/var/lib/redberry` (worlds, DB, backups) with automatic health-check rollback.
- **Accessible & modern UI**: Responsive desktop & mobile layout, Light & Dark mode, English & German UI, WCAG 2.2 AA & W3C compliant, zero inline CSS/JS.

## Frequently Asked Questions (FAQ)

### Can a Raspberry Pi 5 run a Minecraft server?
Yes. A **Raspberry Pi 5 (8 GB RAM)** runs modern Minecraft `1.21.x` and `26.x` servers smoothly for small groups (up to ~10 players) — especially when using **PaperMC** and RedBerry's tuned chunk defaults (`view-distance=8`, `simulation-distance=6`). A Raspberry Pi 4 (4 GB) also works well for 1 server.

### How much RAM do I need for Minecraft on a Raspberry Pi?
Plan **2 GB RAM per modern Minecraft server** (`1.21.x` / `26.x`) plus ~512 MB for Linux and RedBerry. A 4 GB Pi comfortably hosts 1 server; an 8 GB Pi 5 can host 2-3 concurrent instances.

### Does RedBerry support Minecraft 26.x and Java 25?
Yes. RedBerry detects when a Minecraft version (such as `26.4`) requires **Java 25** and automatically downloads and verifies Eclipse Temurin 25 JRE (ARM64) into `/var/lib/redberry/runtimes/java-25/`.

### How do I update RedBerry without losing my Minecraft worlds?
Open **Settings & Updates** in the web UI, click **Check**, and click **Install Update**. RedBerry verifies the SHA256 checksum, backs up its SQLite database, swaps only the binary in `/opt/redberry`, and never touches `/var/lib/redberry` where your worlds and configs live.

### How do friends connect to my Raspberry Pi Minecraft server?
On your home Wi-Fi/LAN, players connect to `redberry.local:25565` (or your Pi's local IP and instance port). To let friends join over the internet, forward only the Minecraft TCP port (e.g. `25565/tcp`) in your router — never expose port `80` of the admin panel to the public internet.

## Project Layout

- `backend/` - Go daemon, SQLite store, REST/SSE API, process & RAM manager, auto-Java 21/25 manager, OTA updater
- `frontend/` - Preact + TypeScript admin UI (EN/DE, Light/Dark, embedded into the Go binary)
- `pi-image/` - Reproducible `pi-gen` (Debian Trixie 64-bit) image builder, hardened systemd units, Avahi (`redberry.local`), Docker build script
- `website/` - Static documentation, hardware checklist & download website (Astro, ready for Cloudflare Pages, includes [`llms.txt`](./website/public/llms.txt))

## Building Locally

Needs Go 1.22+ and Node.js 20+.

```bash
# Build the web UI (outputs into backend/internal/webui/dist)
cd frontend && npm install && npm run build

# Run the backend locally
cd ../backend && go run ./cmd/redberry --data-dir ../data --addr :8080
```

Cross-compile for Raspberry Pi (ARM64):
```bash
cd backend
GOOS=linux GOARCH=arm64 CGO_ENABLED=0 go build -o ../dist/redberry-linux-arm64 ./cmd/redberry
```

## Credits & Support

Made by **[bitekenny](https://bitekenny.com/)** under the [MIT License](./LICENSE).

If this project is useful to you, feel free to leave a star or buy me a coffee:

[![Support on Ko-fi](https://img.shields.io/badge/Support%20on%20Ko--fi-bitekenny-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/bitekenny)
[![Website](https://img.shields.io/badge/Website-bitekenny.com-14171f?style=for-the-badge)](https://bitekenny.com/)
