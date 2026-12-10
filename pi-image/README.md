# RedBerry OS — Raspberry Pi 64-bit Image Pipeline (`pi-gen`)

This directory contains the reproducible [`pi-gen`](https://github.com/RPi-Distro/pi-gen) build pipeline for **RedBerry OS**, a minimal 64-bit (`arm64`) Raspberry Pi OS Lite image with OpenJDK 21, Avahi mDNS (`redberry.local`), UFW firewall rules, and the RedBerry daemon pre-installed and ready on first boot.

## Filesystem Layout & Strict Data Separation

RedBerry strictly separates application binaries from persistent user data so Over-the-Air (OTA) updates **never** touch Minecraft worlds, server configs, backups, or the SQLite database:

| Path | Purpose | Modified by OTA? |
| :--- | :--- | :--- |
| `/opt/redberry/redberry` | Single-binary RedBerry daemon + embedded Web UI | **Yes** (atomic rename) |
| `/opt/redberry/redberry.prev` | Previous binary kept for automatic rollback | **Yes** |
| `/opt/redberry/healthcheck-rollback.sh` | Systemd `ExecStartPost` watchdog script | No |
| `/opt/redberry/firstboot.sh` | One-shot first-boot initialization script | No |
| `/var/lib/redberry/redberry.db` | SQLite metadata & settings (backed up before OTA) | Backed up only |
| `/var/lib/redberry/instances/` | Minecraft server worlds, JARs, and `server.properties` | **NEVER** |
| `/var/lib/redberry/backups/` | Compressed world backups | **NEVER** |
| `/etc/redberry/redberry.env` | Optional daemon environment overrides | **NEVER** |

## Pre-installed Packages & Network Defaults

- **OS Base**: Raspberry Pi OS Lite 64-bit (Bookworm / `arm64`)
- **Java Runtime**: `openjdk-21-jre-headless`
- **Zero-Conf Discovery**: `avahi-daemon` advertising `http://redberry.local` on port `80`
- **Firewall (`ufw`)**: Default deny incoming; allows:
  - `22/tcp` — SSH
  - `80/tcp` — RedBerry Web UI (bound by unprivileged `redberry` user via `CAP_NET_BIND_SERVICE`)
  - `5353/udp` — Avahi mDNS (`redberry.local`)
  - `25565:25600/tcp` — Minecraft server instances
- **Default SSH Credentials**: User `redberry`, Password `redberry` (change on first login or pre-configure SSH keys via Raspberry Pi Imager).

## Building the Image Locally (Docker)

Prerequisites:
- Linux host or WSL2 with Docker running (and `binfmt_misc` / `qemu-user-static` for ARM64 chroot)
- Go 1.24+
- Node.js 22+ (if building the embedded frontend)

Run from the repository root:

```bash
chmod +x pi-image/build-image.sh
./pi-image/build-image.sh v1.0.0
```

Artifacts produced in `pi-image/deploy/`:
- `redberry-v1.0.0-arm64.img.xz` — Flashable Raspberry Pi SD card / NVMe image
- `redberry-v1.0.0-arm64.img.xz.sha256` — SHA256 checksum for the image
- `redberry-linux-arm64.tar.gz` — Standalone OTA release archive
- `checksums.txt` — SHA256 checksums for OTA verification

## Flashing to SD Card / NVMe

Use **Raspberry Pi Imager** ("Use custom" -> select `redberry-vX.Y.Z-arm64.img.xz`), or on Linux/macOS:

```bash
xzcat pi-image/deploy/redberry-v1.0.0-arm64.img.xz | sudo dd of=/dev/sdX bs=4M status=progress conv=fsync
```

Insert into your Raspberry Pi, power on, and open **`http://redberry.local`** in any browser on your local network.

## How OTA Self-Updates & Automatic Rollback Work

1. **Check**: The daemon polls GitHub Releases (`GET /api/updater/status`, cached 15 minutes) and compares SemVer against the running version.
2. **Stage & Verify**: On `POST /api/updater/apply`, RedBerry downloads `redberry-linux-arm64.tar.gz` and `checksums.txt` into `/opt/redberry/staging/` and strictly verifies the SHA256 checksum (rejecting any mismatch).
3. **Safety Backup**: Before modifying binaries, RedBerry backs up `/var/lib/redberry/redberry.db` to `/var/lib/redberry/redberry.db.pre-update-<timestamp>.bak` without touching `/var/lib/redberry/instances/`.
4. **Atomic Swap**: The current `/opt/redberry/redberry` is saved to `/opt/redberry/redberry.prev`, the new binary is atomically renamed into `/opt/redberry/redberry`, and `/opt/redberry/.pending-update` is written.
5. **Graceful Restart & Watchdog**: RedBerry gracefully stops running Minecraft servers and exits with code `75`. Systemd (`Restart=on-failure`) restarts `redberry.service` with the new binary and executes `ExecStartPost=+/opt/redberry/healthcheck-rollback.sh`.
6. **Health Check / Automatic Rollback**: `healthcheck-rollback.sh` polls `http://127.0.0.1:80/api/health` for up to 15 seconds:
   - **Healthy**: Removes `.pending-update` and confirms the update.
   - **Unhealthy**: Automatically restores `/opt/redberry/redberry.prev` -> `/opt/redberry/redberry`, removes `.pending-update`, logs the rollback to the system journal (`redberry-ota`), and restarts `redberry.service`.
