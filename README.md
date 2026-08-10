# MOUSE

Control your computer with your hands and eyes. MOUSE turns your webcam into a
pointer: move the cursor with your hand, steer it with your gaze, and click with
a gesture. Everything runs on your device, fully offline.

Download for macOS, Windows and Linux on the
[Releases page](https://github.com/Aweswomedude1234/cursor-controller/releases).

## Repository layout

MOUSE is a single cross-platform app. The source lives once in `shared/`, and
each platform folder is a thin build wrapper around it (no duplicated code).

```
shared/     The actual app (React UI, Tauri/Rust shell, Python engine)
macos/      Build wrapper for macOS      -> ./build.sh
windows/    Build wrapper for Windows    -> ./build.ps1
linux/      Build wrapper for Linux      -> ./build.sh
```

## Build

Pick your platform and run its wrapper:

```bash
# macOS
./macos/build.sh

# Linux
./linux/build.sh
```

```powershell
# Windows
./windows/build.ps1
```

Each wrapper builds the Python sidecar, stages it for Tauri, and produces the
platform installer. See `shared/README.md` for the underlying steps.

## How it works

- A React + Tauri desktop app renders the UI and owns the window.
- A bundled Python engine (FastAPI + MediaPipe) reads the webcam, detects your
  hand and eyes, and moves the pointer. It runs as a local sidecar process.
- No video, telemetry, or accounts. Nothing leaves your machine.

## License

MIT. Made by Nithilan Murugesan.
