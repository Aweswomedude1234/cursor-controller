# Building Cursor Releases

This guide explains how to build Cursor for Windows (.exe) and macOS (.dmg).

## Prerequisites

### Windows
- Windows 10 or later
- Node.js 18+
- Rust 1.70+ ([install from rustup.rs](https://rustup.rs/))
- Python 3.11+ with `pip`

### macOS
- macOS 11 or later
- Node.js 18+
- Rust 1.70+
- Python 3.11+
- Xcode Command Line Tools: `xcode-select --install`

## Setup

1. Clone the repository:
```bash
git clone https://github.com/Aweswomedude1234/cursor-controller.git
cd cursor-controller
```

2. Install dependencies:
```bash
# Frontend dependencies
npm install

# Backend dependencies
cd src-python
pip install -r requirements.txt
cd ..
```

## Building for Release

### Windows (.exe)

```bash
npm run tauri:build
```

The executable will be at:
```
src-tauri/target/release/bundle/nsis/cursor_0.1.0_x64-setup.exe
```

### macOS (.dmg)

Intel:
```bash
npm run tauri:build
```

Apple Silicon (M1/M2):
```bash
npm run tauri:build
```

The DMG files will be at:
```
src-tauri/target/release/bundle/dmg/cursor_0.1.0_*.dmg
```

## Creating a Release

1. Build for all platforms (Windows and macOS)
2. Tag the release:
```bash
git tag v0.1.0
git push origin v0.1.0
```

3. Create a GitHub release and upload the built files:
   - Go to https://github.com/Aweswomedude1234/cursor-controller/releases/new
   - Tag: `v0.1.0`
   - Title: `Cursor 0.1.0`
   - Upload files:
     - `cursor_0.1.0_x64-setup.exe` (Windows)
     - `cursor_0.1.0_x64.dmg` (macOS Intel)
     - `cursor_0.1.0_aarch64.dmg` (macOS Apple Silicon)

## Troubleshooting

### "Cargo not found"
Make sure Rust is installed: `rustc --version` should work.

### Build fails on Windows
Try running in PowerShell as Administrator.

### macOS: "Code signing required"
Make sure you have valid signing certificates, or build with `--no-sign` flag.
