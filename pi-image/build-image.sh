#!/usr/bin/env bash
set -euo pipefail

# Local Docker-based build script for RedBerry Raspberry Pi 64-bit OS image (.img.xz)
# Usage: ./pi-image/build-image.sh [vX.Y.Z]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
VERSION="${1:-${VERSION:-$(git -C "${REPO_ROOT}" describe --tags --always 2>/dev/null || echo "v0.1.0-dev")}}"
BUILD_WORK_DIR="${SCRIPT_DIR}/work"
PIGEN_DIR="${BUILD_WORK_DIR}/pi-gen"
DEPLOY_DIR="${SCRIPT_DIR}/deploy"
BINARY_STAGE_PATH="${SCRIPT_DIR}/stage-redberry/01-redberry/files/redberry"

echo "============================================================"
echo " RedBerry Raspberry Pi OS Image Builder"
echo " Version : ${VERSION}"
echo " Arch    : linux/arm64 (Raspberry Pi 4 / Pi 5 / Pi Zero 2W)"
echo "============================================================"

# 1. Build embedded Frontend if present
if [ -f "${REPO_ROOT}/frontend/package.json" ]; then
	echo "[1/4] Building Web UI frontend..."
	(
		cd "${REPO_ROOT}/frontend"
		npm ci
		npm run build
	)
	if [ -d "${REPO_ROOT}/frontend/dist" ]; then
		rm -rf "${REPO_ROOT}/backend/internal/webui/dist"
		mkdir -p "${REPO_ROOT}/backend/internal/webui/dist"
		cp -r "${REPO_ROOT}/frontend/dist/." "${REPO_ROOT}/backend/internal/webui/dist/"
	fi
else
	echo "[1/4] No frontend/package.json found; using existing backend/internal/webui/dist."
fi

# 2. Cross-compile RedBerry Go daemon for linux/arm64
echo "[2/4] Cross-compiling RedBerry daemon for linux/arm64 (${VERSION})..."
(
	cd "${REPO_ROOT}/backend"
	GOOS=linux GOARCH=arm64 CGO_ENABLED=0 go build \
		-trimpath \
		-ldflags "-s -w -X main.version=${VERSION} -X github.com/patrickwahler/redberry/internal/config.Version=${VERSION}" \
		-o "${BINARY_STAGE_PATH}" \
		./cmd/redberry
)
chmod 0755 "${BINARY_STAGE_PATH}"

# Also produce the standalone OTA tarball in deploy/
mkdir -p "${DEPLOY_DIR}"
OTA_TARBALL="${DEPLOY_DIR}/redberry-linux-arm64.tar.gz"
tar -C "$(dirname "${BINARY_STAGE_PATH}")" -czf "${OTA_TARBALL}" redberry
(
	cd "${DEPLOY_DIR}"
	sha256sum "$(basename "${OTA_TARBALL}")" > checksums.txt
)
echo "      OTA archive created: ${OTA_TARBALL}"

# 3. Prepare pi-gen (arm64 branch)
echo "[3/4] Preparing pi-gen (arm64)..."
mkdir -p "${BUILD_WORK_DIR}"
if [ ! -d "${PIGEN_DIR}" ]; then
	git clone --depth 1 --branch arm64 https://github.com/RPi-Distro/pi-gen.git "${PIGEN_DIR}"
else
	git -C "${PIGEN_DIR}" fetch --depth 1 origin arm64
	git -C "${PIGEN_DIR}" reset --hard origin/arm64
fi

cp "${SCRIPT_DIR}/config" "${PIGEN_DIR}/config"
rm -rf "${PIGEN_DIR}/stage-redberry"
cp -r "${SCRIPT_DIR}/stage-redberry" "${PIGEN_DIR}/stage-redberry"

# Ensure stage2 does not export an intermediate image; only stage-redberry exports the final image.
rm -f "${PIGEN_DIR}/stage2/EXPORT_IMAGE" "${PIGEN_DIR}/stage2/EXPORT_NOOBS"
touch "${PIGEN_DIR}/stage-redberry/EXPORT_IMAGE"

chmod +x \
	"${PIGEN_DIR}/stage-redberry/prerun.sh" \
	"${PIGEN_DIR}/stage-redberry/01-redberry/00-run.sh" \
	"${PIGEN_DIR}/stage-redberry/01-redberry/files/healthcheck-rollback.sh" \
	"${PIGEN_DIR}/stage-redberry/01-redberry/files/firstboot.sh" \
	"${PIGEN_DIR}/stage-redberry/01-redberry/files/redberry"

# 4. Run pi-gen inside Docker
echo "[4/4] Running pi-gen inside Docker (this may take 10-20 minutes on first run)..."
(
	cd "${PIGEN_DIR}"
	./build-docker.sh
)

# Collect and rename output image
BUILT_IMG="$(find "${PIGEN_DIR}/deploy" -maxdepth 1 -type f -name '*.img.xz' | head -n 1)"
if [ -z "${BUILT_IMG}" ]; then
	echo "ERROR: No .img.xz file produced in ${PIGEN_DIR}/deploy" >&2
	exit 1
fi

FINAL_IMG="${DEPLOY_DIR}/redberry-${VERSION}-arm64.img.xz"
mv -f "${BUILT_IMG}" "${FINAL_IMG}"
(
	cd "${DEPLOY_DIR}"
	sha256sum "$(basename "${FINAL_IMG}")" > "$(basename "${FINAL_IMG}").sha256"
)

echo "============================================================"
echo " Build Complete!"
echo " Image   : ${FINAL_IMG}"
echo " SHA256  : ${FINAL_IMG}.sha256"
echo " OTA     : ${OTA_TARBALL}"
echo "============================================================"
