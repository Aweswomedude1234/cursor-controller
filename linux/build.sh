#!/usr/bin/env bash
#
# Build MOUSE for Linux (x86_64) from the shared source.
# Produces an .AppImage under
# shared/src-tauri/target/x86_64-unknown-linux-gnu/release/bundle/appimage/.
#
set -euo pipefail

TARGET="x86_64-unknown-linux-gnu"
ROOT="$(cd "$(dirname "$0")/../shared" && pwd)"
cd "$ROOT"

echo "==> System dependencies (Debian/Ubuntu). Skip if already installed."
echo "    sudo apt-get install -y libwebkit2gtk-4.1-dev libgtk-3-dev \\"
echo "      libayatana-appindicator3-dev librsvg2-dev patchelf build-essential libssl-dev"

echo "==> Installing frontend dependencies"
npm install

echo "==> Building Python sidecar"
pushd src-python >/dev/null
pip install -r requirements.txt pyinstaller
pyinstaller mouse_backend.spec
popd >/dev/null

echo "==> Staging sidecar binary for Tauri"
mkdir -p src-tauri/binaries
cp "src-python/dist/mouse-backend" "src-tauri/binaries/mouse-backend-${TARGET}"

echo "==> Building the Linux app"
npm run tauri build -- --target "${TARGET}"

echo "==> Done. Look in src-tauri/target/${TARGET}/release/bundle/appimage/"
