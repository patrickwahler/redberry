#!/bin/bash
set -euo pipefail

DESIRED_FILE="/etc/redberry/desired-hostname"

log() {
	logger -t redberry-hostname "$1"
	echo "[redberry-hostname] $1"
}

if [ ! -f "${DESIRED_FILE}" ]; then
	exit 0
fi

NEW_HOST="$(tr -d '\r\n' < "${DESIRED_FILE}" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"

# Re-validate strictly (2..32 chars, lowercase ASCII alphanumeric & hyphens, no leading/trailing hyphen)
if [[ ${#NEW_HOST} -lt 2 || ${#NEW_HOST} -gt 32 ]] || [[ ! "${NEW_HOST}" =~ ^[a-z0-9]([a-z0-9-]{0,30}[a-z0-9])?$ ]]; then
	log "ERROR: Rejecting invalid hostname: '${NEW_HOST}'"
	exit 1
fi

case "${NEW_HOST}" in
	localhost|local|broadcasthost|ip6-localhost|ip6-loopback)
		log "ERROR: Rejecting reserved hostname: '${NEW_HOST}'"
		exit 1
		;;
esac

CURRENT_HOST="$(hostname || true)"
if [ "${CURRENT_HOST}" = "${NEW_HOST}" ]; then
	exit 0
fi

log "Applying new hostname: ${CURRENT_HOST} -> ${NEW_HOST}"
hostnamectl set-hostname "${NEW_HOST}"

# Safely update 127.0.1.1 entry in /etc/hosts (or append if missing)
if grep -qE '^[[:space:]]*127\.0\.1\.1[[:space:]]' /etc/hosts; then
	TMP_HOSTS="$(mktemp /etc/hosts.redberry.XXXXXX)"
	trap 'rm -f "${TMP_HOSTS}"' EXIT
	awk -v host="${NEW_HOST}" '
		/^[[:space:]]*127\.0\.1\.1[[:space:]]/ { print "127.0.1.1\t" host; next }
		{ print }
	' /etc/hosts > "${TMP_HOSTS}"
	chmod 0644 "${TMP_HOSTS}"
	mv -f "${TMP_HOSTS}" /etc/hosts
	trap - EXIT
else
	printf '127.0.1.1\t%s\n' "${NEW_HOST}" >> /etc/hosts
fi

# Restart Avahi mDNS so http://<NEW_HOST>.local is advertised immediately
systemctl restart avahi-daemon || true
log "Hostname updated to ${NEW_HOST} (http://${NEW_HOST}.local)"
