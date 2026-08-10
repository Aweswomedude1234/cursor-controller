# shared

The single, cross-platform MOUSE application source. All three platform builds
(`macos/`, `windows/`, `linux/`) are produced from this one codebase.

```
src/          React + Vite frontend (the app UI)
src-tauri/    Tauri + Rust desktop shell (spawns the backend, owns the window)
src-python/   Python tracking engine (FastAPI + MediaPipe), shipped as a sidecar
public/       Static web assets
```

## Build from here

```bash
npm install

# 1) Build the Python sidecar
cd src-python
pip install -r requirements.txt pyinstaller
pyinstaller mouse_backend.spec
cd ..

# 2) Place the sidecar where Tauri expects it (name it for your target triple)
mkdir -p src-tauri/binaries
cp src-python/dist/mouse-backend src-tauri/binaries/mouse-backend-<target-triple>

# 3) Build the desktop app
npm run tauri build
```

Most people should use the convenience scripts in the platform folders instead:
`../macos/build.sh`, `../windows/build.ps1`, `../linux/build.sh`.
