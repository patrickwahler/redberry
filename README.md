<div align="center">

<img src="frontend/public/favicon.svg" alt="RedBerry Logo" width="84" height="84" />

# RedBerry

Minecraft server manager and ready-to-flash OS image for Raspberry Pi.

[![Latest Release](https://img.shields.io/github/v/release/patrickwahler/redberry?style=for-the-badge&color=b8143a&label=Download%20.img.xz)](https://github.com/patrickwahler/redberry/releases/latest)
[![CI Status](https://img.shields.io/github/actions/workflow/status/patrickwahler/redberry/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/patrickwahler/redberry/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](./LICENSE)
[![Platform](https://img.shields.io/badge/Raspberry%20Pi-64--bit%20ARM64-C51A4A?style=for-the-badge&logo=raspberrypi&logoColor=white)](#hardware)
[![Support on Ko-fi](https://img.shields.io/badge/Ko--fi-bitekenny-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/bitekenny)

</div>

---

I built RedBerry because I wanted a simple way to run one or more Minecraft servers on a Raspberry Pi without messing around with Docker, SSH, Java versions, or manual `server.properties` editing every time.

Flash the image onto a microSD card, plug in the Pi, open the web UI in your browser, and start playing. The daemon is written in Go (~20 MB RAM) so almost all of your Pi's memory goes to Minecraft.

## Quick Start

<table>
  <tr>
    <td align="center" width="33%" valign="top">
      <img src="https://cdn.simpleicons.org/github/b8143a" alt="GitHub" width="40" height="40" /><br /><br />
      <strong>1. Download the image</strong><br /><br />
      Grab the latest <code>redberry-vX.Y.Z-arm64.img.xz</code> from <a href="https://github.com/patrickwahler/redberry/releases/latest"><strong>Releases</strong></a>.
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

> You don't have to re-flash your SD card for updates. Once RedBerry is running, you can update straight from **Settings & Updates** in the web UI. Your worlds, backups and configs stay in `/var/lib/redberry`.

## Hardware

Modern Minecraft versions (`1.21.x` / `26.x`) need a 64-bit Raspberry Pi with decent RAM and a fast SD card. Older Pi 3 or Zero boards don't really have enough memory or CPU for this.

| Part | Minimum (1 server) | Recommended (1-3 servers) | Links* |
| :--- | :--- | :--- | :--- |
| **Board** | Raspberry Pi 4 (4 GB) | **Raspberry Pi 5 (8 GB)** | [Raspberry Pi 5 8GB](https://www.amazon.de/s?k=Raspberry+Pi+5+8GB&tag=YOUR-AFFILIATE-TAG) |
| **microSD** | 32 GB Class 10 / A1 | **64 GB+ A2 card** (e.g. SanDisk Extreme) | [SanDisk Extreme A2](https://www.amazon.de/s?k=SanDisk+Extreme+64GB+A2+microSD&tag=YOUR-AFFILIATE-TAG) |
| **Power** | Official 15 W USB-C PSU | **Official 27 W USB-C PSU** | [Official 27W PSU](https://www.amazon.de/s?k=Raspberry+Pi+5+27W+USB-C+Netzteil&tag=YOUR-AFFILIATE-TAG) |
| **Cooling** | Basic heatsink case | **Official Active Cooler** | [Pi 5 Active Cooler](https://www.amazon.de/s?k=Raspberry+Pi+5+Active+Cooler&tag=YOUR-AFFILIATE-TAG) |
| **Network** | Wi-Fi | **Ethernet (Cat 6)** | [Cat 6 Cable](https://www.amazon.de/s?k=Cat6+Ethernet+Kabel&tag=YOUR-AFFILIATE-TAG) |

<sub>*Links with <code>tag=YOUR-AFFILIATE-TAG</code> are affiliate placeholders. Buying through them doesn't cost extra and helps cover hardware/testing costs.</sub>

## Default Settings (Tuned for Pi)

Out of the box, Vanilla Minecraft uses `view-distance=10` and `simulation-distance=10`, which easily pegs a Raspberry Pi's CPU when players explore new chunks. RedBerry sets more sensible defaults for new instances (you can change all of them in the UI):

| Setting | RedBerry Default | Vanilla Default | Notes |
| :--- | :---: | :---: | :--- |
| **Engine** | **PaperMC** | Vanilla | Way lighter on CPU than Vanilla, works with normal Minecraft clients. |
| **RAM** | **2048 MB** *(1024 MB on <= 2 GB)* | 1024 MB | Avoids constant GC spikes on `1.21.x` / `26.x`. |
| `view-distance` | `8` | `10` | Good balance between view range and chunk load. |
| `simulation-distance` | `6` | `10` | Cuts active ticked chunks by ~60%. |
| `sync-chunk-writes` | `false` | `true` | Less microSD I/O blocking during saves. |
| `entity-broadcast-range-percentage` | `75` | `100` | Less entity network traffic. |
| `max-players` | `10` | `20` | Reasonable default for a home Pi server. |
| `white-list` / `enforce-whitelist` | `false` | `true` *(26.x+)* | Off by default so friends can join right away. Toggle live in **Players & Lists**. |
| **JVM Flags** | Aikar's G1GC | Default | Standard G1GC tuning for Minecraft servers. |
| **Java** | Auto (21 & 25 LTS) | Manual | Downloads Temurin Java 25 automatically when you run Minecraft `26.x+`. |

## What's Included

- **Multi-instance support** with automatic port assignment (`25565`, `25566`, ...) and a RAM guard so you don't OOM-crash the Pi
- **Vanilla & PaperMC** version picker with hash checks on download
- **Live stats** (CPU, RAM, Pi temperature, disk space, online players) and live console via SSE
- **Full `server.properties` editor** plus Ops, live Whitelist toggle, Bans, and `.tar.gz` backups
- **Optional login**: open on your LAN by default, or set a username/password (Argon2id) in Settings
- **In-place OTA updates** with automatic rollback if a new build fails its health check
- **Light & Dark mode**, responsive layout, **English & German** UI, keyboard & screen-reader friendly (WCAG 2.2 AA)

## Project Layout

- `backend/` - Go daemon, SQLite store, API, process/RAM manager, auto-Java, OTA updater
- `frontend/` - Preact + TypeScript admin UI (bundled into the Go binary)
- `pi-image/` - `pi-gen` config (Debian Trixie 64-bit), systemd units, Avahi (`redberry.local`), Docker build script
- `website/` - Static docs & download site (Astro)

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
