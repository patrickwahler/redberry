#!/bin/bash -e

if [ ! -f "files/redberry" ]; then
	echo "ERROR: files/redberry ARM64 binary not found!" >&2
	echo "Run pi-image/build-image.sh or cross-compile backend/cmd/redberry first." >&2
	exit 1
fi

# Strict separation:
#   /opt/redberry      -> application binary & OTA scripts (managed by OTA updater)
#   /var/lib/redberry  -> persistent SQLite DB, Minecraft instances, and backups (NEVER overwritten by OTA)
#   /etc/redberry      -> optional environment overrides (NEVER overwritten by OTA)
install -d -m 0755 "${ROOTFS_DIR}/opt/redberry"
install -d -m 0750 "${ROOTFS_DIR}/var/lib/redberry"
install -d -m 0750 "${ROOTFS_DIR}/var/lib/redberry/instances"
install -d -m 0750 "${ROOTFS_DIR}/var/lib/redberry/backups"
install -d -m 0750 "${ROOTFS_DIR}/etc/redberry"

install -m 0755 files/redberry "${ROOTFS_DIR}/opt/redberry/redberry"

# Root-owned privileged helper scripts (outside redberry ReadWritePaths to prevent privilege escalation)
install -d -m 0755 "${ROOTFS_DIR}/usr/local/libexec/redberry"
install -m 0755 files/healthcheck-rollback.sh "${ROOTFS_DIR}/usr/local/libexec/redberry/healthcheck-rollback.sh"
install -m 0755 files/firstboot.sh "${ROOTFS_DIR}/usr/local/libexec/redberry/firstboot.sh"
install -m 0755 files/apply-hostname.sh "${ROOTFS_DIR}/usr/local/libexec/redberry/apply-hostname.sh"

# Optional environment override file (never overwritten on OTA updates)
cat >"${ROOTFS_DIR}/etc/redberry/redberry.env" <<'EOF'
# Optional RedBerry daemon environment overrides.
# Changes here persist across OTA updates.
# REDBERRY_UPDATE_REPO=patrickwahler/redberry
EOF
chmod 0640 "${ROOTFS_DIR}/etc/redberry/redberry.env"

# Systemd units
install -d -m 0755 "${ROOTFS_DIR}/etc/systemd/system"
install -m 0644 files/redberry.service "${ROOTFS_DIR}/etc/systemd/system/redberry.service"
install -m 0644 files/redberry-firstboot.service "${ROOTFS_DIR}/etc/systemd/system/redberry-firstboot.service"
install -m 0644 files/redberry-hostname.path "${ROOTFS_DIR}/etc/systemd/system/redberry-hostname.path"
install -m 0644 files/redberry-hostname.service "${ROOTFS_DIR}/etc/systemd/system/redberry-hostname.service"

# Avahi mDNS service advertisement (http://redberry.local)
install -d -m 0755 "${ROOTFS_DIR}/etc/avahi/services"
install -m 0644 files/redberry.avahi.service "${ROOTFS_DIR}/etc/avahi/services/redberry.service"

on_chroot <<'EOF'
# Ensure 'redberry' user exists (created by FIRST_USER_NAME=redberry, fallback if omitted)
if ! id -u redberry >/dev/null 2>&1; then
	useradd --system --create-home --shell /bin/bash redberry
fi

chown -R redberry:redberry /opt/redberry /var/lib/redberry /etc/redberry

# Enable services for automatic startup (UFW firewall rules are applied safely on first boot)
systemctl enable avahi-daemon.service
systemctl enable redberry-firstboot.service
systemctl enable redberry-hostname.path
systemctl enable redberry.service
EOF
