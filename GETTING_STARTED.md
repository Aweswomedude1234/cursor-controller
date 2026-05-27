# Getting Started with Cursor

## Overview

Cursor is a complete hand gesture + eye tracking mouse controller. This guide walks you through building and running the application from source.

## Architecture Quick Reference

```
┌─────────────────────────────────────────────────────────┐
│           Cursor Desktop Application                     │
├──────────────────────────┬──────────────────────────────┤
│ Tauri (Rust + React)     │ Python FastAPI Sidecar       │
│ - UI/Dashboard           │ - MediaPipe tracking         │
│ - Settings               │ - Hand detection             │
│ - Onboarding             │ - Eye gaze estimation        │
│ - Sidecar manager        │ - Gesture classification     │
│                          │ - Mouse control (pynput)     │
├──────────────────────────┴──────────────────────────────┤
│ Communication: WebSocket (60fps) + REST API             │
└─────────────────────────────────────────────────────────┘
```

## Prerequisites

**System Requirements:**
- macOS 11+ or Windows 10/11
- 4GB RAM minimum
- Webcam

**Development Requirements:**
- Python 3.11+
- Node.js 18+
- Rust 1.70+ (for Tauri)
- npm or yarn

## Quick Setup

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/yourusername/cursor.git
cd cursor

# Python backend deps
cd src-python
pip install -r requirements.txt
cd ..

# Frontend deps
npm install
```

### 2. Download MediaPipe Models

The app needs `hand_landmarker.task` and `face_landmarker.task` model files from Google:

```bash
# Create models directory
mkdir -p src-python/models

# Download models from MediaPipe:
# https://developers.google.com/mediapipe/solutions/vision/hand_landmarker/index

# Place hand_landmarker.task and face_landmarker.task in src-python/models/
```

### 3. Development Workflow

**Terminal 1 - Python Backend:**
```bash
python src-python/main.py
```
Backend will start on `http://localhost:9842`

**Terminal 2 - Frontend (in separate window):**
```bash
npm run tauri:dev
```
This launches the Tauri dev server and opens the app window.

### 4. Build for Release

```bash
npm run tauri:build
```

Outputs:
- **Windows:** `src-tauri/target/release/bundle/nsis/cursor_*.exe`
- **macOS:** `src-tauri/target/release/bundle/dmg/cursor_*.dmg`

## File Structure

```
cursor/
├── src-python/              # Python ML backend
│   ├── main.py             # Entry point
│   ├── server.py           # FastAPI server
│   ├── tracker/            # MediaPipe models
│   │   ├── camera.py       # OpenCV capture
│   │   ├── hand_tracker.py
│   │   ├── eye_tracker.py
│   │   ├── gesture_engine.py
│   │   └── mouse_controller.py
│   ├── config/             # Settings management
│   ├── calibration/        # Calibration routines
│   └── requirements.txt
│
├── src-tauri/              # Rust desktop shell
│   ├── src/
│   │   ├── main.rs
│   │   ├── commands/       # Sidecar management
│   │   └── lib.rs
│   └── tauri.conf.json     # App config
│
├── src/                    # React TypeScript UI
│   ├── pages/             # Dashboard, Settings, Onboarding
│   ├── components/        # Reusable UI components
│   ├── hooks/            # useBackendWS, useSettings, useOnboarding
│   ├── store/            # Zustand state (settings, tracking)
│   ├── types/            # TypeScript interfaces
│   └── styles/           # Tailwind CSS
│
├── landing/               # Static marketing website
│   ├── index.html
│   ├── css/style.css
│   └── js/main.js
│
├── .github/workflows/    # GitHub Actions CI/CD
├── package.json          # Node dependencies
├── vite.config.ts        # Vite bundler config
├── tailwind.config.ts    # Tailwind CSS config
├── tsconfig.json         # TypeScript config
└── README.md             # Full documentation
```

## Key Technologies

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Gesture Detection | MediaPipe Tasks API | Hand + face landmark detection |
| Backend Server | FastAPI + uvicorn | REST API + WebSocket streaming |
| Desktop App | Tauri v2 | Native app shell (Windows/Mac) |
| Frontend | React 19 + TypeScript | User interface |
| State | Zustand | Application state management |
| Styling | Tailwind CSS | Modern CSS framework |
| IPC | WebSocket + HTTP | Backend ↔ Frontend communication |
| Packaging | PyInstaller + Tauri | Distributable installers |

## API Reference

### REST Endpoints

```
GET  /health                              Health check
GET  /settings                            Get all settings
PATCH /settings/{key}                     Update setting
POST /settings                            Replace all settings

POST /calibration/hand/start              Begin hand calibration
POST /calibration/hand/stop               Finish & compute bounds
POST /calibration/eye/start               Begin eye calibration
POST /calibration/eye/capture-point       Record gaze sample
POST /calibration/eye/stop                Finish & compute transform
```

### WebSocket Messages

**From backend (localhost:9842/ws):**
```json
{
  "type": "tracking_frame",
  "payload": {
    "hand_detected": true,
    "hand_count": 1,
    "active_gesture": "pinch_thumb_index",
    "landmarks_normalized": [[x,y,z], ...],
    "gaze_detected": false
  }
}
```

## Gesture List

| Gesture | Landmark Source | Default Action |
|---------|-----------------|-----------------|
| `index_tip_move` | Landmark 8 position | Move cursor |
| `pinch_thumb_index` | Distance(4,8) < 0.05 | Left click |
| `pinch_thumb_middle` | Distance(4,12) < 0.05 | Right click |
| `two_finger_vertical` | Landmarks 8+12 moving Y | Scroll |
| `two_hand_pinch_zoom` | Distance between hands | Zoom in/out |
| `eye_gaze` | Iris offset (optional) | Blend with hand |

## Troubleshooting

### Backend won't start
```bash
# Check port 9842 is free
lsof -i :9842  # macOS/Linux
netstat -ano | findstr :9842  # Windows

# Ensure MediaPipe models downloaded
ls src-python/models/
```

### Camera not detected
- Grant webcam permissions in OS settings
- Try selecting different camera index in settings

### Gestures not working
- Run onboarding wizard again (Settings → Recalibrate)
- Check lighting is adequate
- Adjust `min_detection_confidence` in settings

### Build fails
```bash
# Clean and rebuild
rm -rf src-tauri/target
npm run tauri:build
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Make your changes
4. Run tests/linting
5. Commit (`git commit -m "Add amazing feature"`)
6. Push and open a PR

## Release Process

1. Update version in `package.json` and `src-tauri/Cargo.toml`
2. Create a git tag: `git tag v0.2.0`
3. Push tag: `git push origin v0.2.0`
4. GitHub Actions automatically builds and publishes to Releases

## License

MIT License - See [LICENSE](LICENSE) for details.

## Support

- **Issues:** [GitHub Issues](https://github.com/yourusername/cursor/issues)
- **Discussions:** [GitHub Discussions](https://github.com/yourusername/cursor/discussions)
- **Docs:** Check README.md for comprehensive documentation

---

**Happy gesturing! 👐**
