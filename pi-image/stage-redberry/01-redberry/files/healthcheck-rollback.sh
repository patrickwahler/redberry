#!/usr/bin/env bash
set -euo pipefail

OPT_DIR="/opt/redberry"
MARKER_FILE="${OPT_DIR}/.pending-update"
CURRENT_BIN="${OPT_DIR}/redberry"
PREV_BIN="${OPT_DIR}/redberry.prev"
HEALTH_URL="http://127.0.0.1:80/api/health"
MAX_WAIT_SECONDS=15

log() {
	logger -t redberry-ota "$1"
	echo "[redberry-ota] $1"
}

# Fast path: no pending OTA update to verify.
if [ ! -f "${MARKER_FILE}" ]; then
	exit 0
fi

log "Pending OTA update detected. Polling ${HEALTH_URL} for up to ${MAX_WAIT_SECONDS}s..."

for ((i = 1; i <= MAX_WAIT_SECONDS; i++)); do
	if curl -fsS --max-time 2 "${HEALTH_URL}" >/dev/null 2>&1; then
		log "Health check passed after ${i}s. Confirming OTA update and clearing marker."
		rm -f "${MARKER_FILE}"
		exit 0
	fi
	sleep 1
done

log "ERROR: New RedBerry binary failed health check after ${MAX_WAIT_SECONDS}s! Initiating automatic rollback."

if [ -f "${PREV_BIN}" ]; then
	mv -f "${PREV_BIN}" "${CURRENT_BIN}"
	chown redberry:redberry "${CURRENT_BIN}" || true
	chmod 0755 "${CURRENT_BIN}"
	rm -f "${MARKER_FILE}"
	log "Restored previous binary from ${PREV_BIN}. Restarting redberry.service..."
	systemctl --no-block restart redberry.service
else
	log "CRITICAL: Rollback binary ${PREV_BIN} not found; clearing marker to avoid infinite rollback loop."
	rm -f "${MARKER_FILE}"
	exit 1
fi

exit 0
