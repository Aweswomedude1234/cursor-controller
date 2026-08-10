#!/usr/bin/env bash
#
# Build MOUSE for macOS (Apple Silicon) from the shared source.
# Produces a .dmg under shared/src-tauri/target/aarch64-apple-darwin/release/bundle/dmg/.
#
set -euo pipefail

TARGET="aarch64-apple-darwin"
ROOT="$(cd "$(dirname "$0")/../shared" && pwd)"
cd "$ROOT"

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

echo "==> Building the macOS app"
npm run tauri build -- --target "${TARGET}"

echo "==> Done. Look in src-tauri/target/${TARGET}/release/bundle/dmg/"
