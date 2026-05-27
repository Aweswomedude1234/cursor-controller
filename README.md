# Cursor — Hand Gesture Mouse Controller

Control your computer with hand gestures and eye gaze. Built with MediaPipe, Tauri, and React.

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![GitHub](https://img.shields.io/badge/github-cursor-black?logo=github)](https://github.com/yourusername/cursor)

## Features

✨ **Hand Gesture Tracking** — Move your cursor naturally with hand movements  
👌 **Pinch to Click** — Left/right click with thumb + finger pinch gestures  
👀 **Eye Gaze Tracking** — Optional eye-based cursor control (configurable blend with hand)  
🔄 **Scroll & Zoom** — Two-finger gestures for scrolling and zooming  
⚙️ **Dashboard** — Customize gesture bindings and sensitivity  
🎓 **Onboarding** — Guided setup wizard with camera & gesture calibration  
🎨 **Modern UI** — Clean, white-background design with Open Sans typography  
📦 **Cross-Platform** — Windows (.exe) and macOS (.dmg) installers  
🔓 **Open Source** — MIT licensed, fully transparent

## Quick Start

### Download
- [Download for Windows (.exe)](https://github.com/yourusername/cursor/releases/latest)
- [Download for macOS (.dmg)](https://github.com/yourusername/cursor/releases/latest)

### First Run
1. Install and launch Cursor
2. Allow camera access when prompted
3. Follow the 5-step onboarding wizard:
   - Camera check
   - Hand workspace calibration
   - Optional eye gaze calibration
   - Gesture training
4. Start controlling your mouse with hand gestures!

## Building from Source

### Requirements
- Python 3.11+
- Node.js 18+ & npm
- Rust 1.70+ (for Tauri)
- Git

### Setup

```bash
# Clone the repo
git clone https://github.com/yourusername/cursor.git
cd cursor

# Install Python dependencies
cd src-python
pip install -r requirements.txt
cd ..

# Install Node dependencies
npm install

# For development (requires both running simultaneously):
# Terminal 1: Run Python backend
python src-python/main.py

# Terminal 2: Run Tauri dev server
npm run tauri dev
```

### Building Installers

```bash
# Build the desktop app (generates platform-specific installer)
npm run tauri build

# Output:
# - Windows: src-tauri/target/release/bundle/nsis/cursor_*.exe
# - macOS: src-tauri/target/release/bundle/dmg/cursor_*.dmg
```

### Release

```bash
# Tag a release (triggers GitHub Actions)
git tag v0.1.0
git push origin v0.1.0

# Installers will be built and published to GitHub Releases automatically
```

## Project Structure

```
cursor/
├── src-python/          # FastAPI backend + MediaPipe tracker
│   ├── main.py          # Sidecar entry point
│   ├── server.py        # FastAPI app (REST + WebSocket)
│   ├── tracker/         # Hand/eye tracking + gesture recognition
│   ├── config/          # Settings management
│   ├── calibration/     # Camera calibration routines
│   └── models/          # MediaPipe .task model files
├── src-tauri/           # Rust shell (sidecar manager + window)
│   ├── src/
│   │   ├── main.rs
│   │   ├── lib.rs
│   │   └── commands/sidecar.rs
│   └── tauri.conf.json
├── src/                 # React + TypeScript frontend
│   ├── pages/           # Dashboard, Settings, Onboarding
│   ├── components/      # UI components
│   ├── hooks/           # Custom hooks (WebSocket, settings)
│   ├── store/           # Zustand state (settings, tracking)
│   └── styles/          # Tailwind + globals
├── landing/             # Static marketing website
│   ├── index.html
│   ├── css/style.css
│   └── js/main.js
└── .github/workflows/   # CI/CD (GitHub Actions)
```

## How It Works

**Architecture Overview:**

```
Webcam
  ↓
[Python Backend - src-python/main.py]
  ├─ OpenCV: Capture frames at 60fps
  ├─ MediaPipe: Extract hand & eye landmarks
  ├─ GestureEngine: Classify landmarks → named gestures
  ├─ MouseController: Translate gestures → mouse moves/clicks
  └─ FastAPI: Serve REST API + WebSocket stream
       ↓
[Tauri - src-tauri/]
  └─ Spawns Python as sidecar, manages lifecycle
       ↓
[React Frontend - src/]
  ├─ Connects to WebSocket @ localhost:9842/ws
  ├─ Displays live camera + landmark overlay
  ├─ Allows gesture binding configuration
  └─ Manages onboarding & calibration flow
```

**Data Flow:**
1. Python backend runs as a Tauri sidecar process
2. Frontend connects via WebSocket (`ws://localhost:9842/ws`) to receive live tracking frames (60fps)
3. Settings are synced via REST API (`http://localhost:9842/settings`)
4. Calibration is triggered via POST endpoints
5. Mouse control happens directly from Python via `pynput`

## Gesture Reference

| Gesture | Gesture Type | Default Action | Customizable |
|---------|---|---|---|
| Index Fingertip Movement | Hand position | Move cursor | Yes |
| Thumb + Index Pinch | Pinch distance | Left click | Yes |
| Thumb + Middle Pinch | Pinch distance | Right click | Yes |
| Two-Finger Vertical | Hand position | Scroll | Yes |
| Two-Hand Spread/Close | Inter-hand distance | Zoom | Yes |
| Eye Gaze | Eye iris offset | Cursor blend (30% default) | Yes |

## Configuration

Settings are stored at:
- **Windows:** `%APPDATA%\cursor\settings.json`
- **macOS:** `~/Library/Application Support/cursor/settings.json`

Example settings:
```json
{
  "hand_tracking": {
    "enabled": true,
    "min_detection_confidence": 0.7
  },
  "eye_tracking": {
    "enabled": false,
    "gaze_blend_weight": 0.3
  },
  "cursor": {
    "sensitivity": 1.5,
    "smoothing_factor": 0.5
  },
  "gestures": {
    "bindings": [
      {
        "gesture": "index_tip_move",
        "action": "move_cursor"
      },
      {
        "gesture": "pinch_thumb_index",
        "action": "left_click"
      }
    ]
  }
}
```

## Development

### Adding a New Gesture

1. **Add landmark classifier** in `src-python/tracker/gesture_engine.py`
2. **Define gesture name** in `src/types/events.ts`
3. **Add binding option** in `src/components/GestureBindingRow.tsx`
4. **Wire action handler** in `src-python/tracker/mouse_controller.py`

### Performance Tuning

- **CPU usage too high?** Reduce `target_fps` in settings or disable eye tracking
- **Cursor jittery?** Increase `smoothing_factor` (0.0 = disabled, 1.0 = max smoothing)
- **Gestures not detecting?** Lower `min_detection_confidence` in hand_tracking settings

### Debugging

Enable debug logs:
```bash
# Python backend
export DEBUG=1
python src-python/main.py

# Frontend (in browser DevTools)
localStorage.setItem('DEBUG', 'cursor:*')
```

## Troubleshooting

**Camera not found**
- Check camera is connected and not in use by another app
- Grant camera permissions in OS settings
- Try selecting a different camera index in settings

**Gestures not working**
- Run the onboarding wizard again (Settings → Recalibrate)
- Ensure good lighting for hand detection
- Check hand is fully visible in camera frame
- Lower detection confidence threshold in settings

**App won't start**
- Ensure no other Cursor instance is running
- Check port 9842 is available (if in use, close the app using it)
- Try deleting the settings file and restarting

## Contributing

Contributions are welcome! Please:
1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

## Acknowledgments

- **MediaPipe** — Hand and face landmark detection
- **Tauri** — Cross-platform desktop app framework
- **React** — UI framework
- **pynput** — Cross-platform mouse/keyboard control

## Support

- 📋 [GitHub Issues](https://github.com/yourusername/cursor/issues) — Bug reports & feature requests
- 💬 [GitHub Discussions](https://github.com/yourusername/cursor/discussions) — Q&A & ideas
- 📧 Email support: hello@cursor-app.dev

---

**Built with ❤️ for a more natural way to interact with computers.**
# mediapipecursor
