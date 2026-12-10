#!/usr/bin/env bash
set -euo pipefail

log() {
	logger -t redberry-firstboot "$1"
	echo "[redberry-firstboot] $1"
}

log "Running RedBerry first-boot initialization..."

# Ensure strict separation directories exist and have proper ownership.
mkdir -p /opt/redberry /var/lib/redberry/instances /var/lib/redberry/backups /etc/redberry
chown -R redberry:redberry /opt/redberry /var/lib/redberry /etc/redberry
chmod 0750 /var/lib/redberry /var/lib/redberry/instances /var/lib/redberry/backups /etc/redberry

# Ensure hostname is set to 'redberry' for mDNS (redberry.local).
CURRENT_HOST="$(hostname || true)"
if [ "${CURRENT_HOST}" != "redberry" ]; then
	log "Setting hostname to redberry..."
	if command -v hostnamectl >/dev/null 2>&1; then
		hostnamectl set-hostname redberry || true
	else
		echo "redberry" >/etc/hostname
		hostname redberry || true
	fi
	if ! grep -q "127.0.1.1.*redberry" /etc/hosts; then
		echo "127.0.1.1 redberry" >>/etc/hosts
	fi
fi

# Expand root filesystem on first boot if raspi-config is available.
if command -v raspi-config >/dev/null 2>&1; then
	log "Ensuring root filesystem is expanded..."
	raspi-config --expand-rootfs || true
fi

# Ensure Avahi mDNS daemon is running so http://redberry.local resolves immediately.
if command -v systemctl >/dev/null 2>&1; then
	systemctl enable --now avahi-daemon.service || true
	systemctl restart avahi-daemon.service || true
fi

date -u +"%Y-%m-%dT%H:%M:%SZ" >/var/lib/redberry/.firstboot-done
chown redberry:redberry /var/lib/redberry/.firstboot-done
log "RedBerry first-boot initialization complete."
