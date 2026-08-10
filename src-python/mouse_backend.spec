# -*- mode: python ; coding: utf-8 -*-
"""
PyInstaller spec for the MOUSE backend sidecar.

Produces a single-file executable named `mouse-backend` that the Tauri app
spawns as an external binary. Bundles MediaPipe (its native libs and data
files), the downloaded landmark models, and uvicorn's dynamically imported
modules so the frozen server starts without the interpreter present.

Build (from the src-python directory):
    pyinstaller mouse_backend.spec
"""
import os
from PyInstaller.utils.hooks import collect_all, collect_submodules

block_cipher = None

# --- MediaPipe: pull in every module, binary and data file it ships. ---
mp_datas, mp_binaries, mp_hiddenimports = collect_all("mediapipe")

# --- Landmark models downloaded into ./models by CI (or the user). ---
model_datas = []
models_dir = os.path.join(os.getcwd(), "models")
if os.path.isdir(models_dir):
    for name in os.listdir(models_dir):
        if name.endswith(".task"):
            model_datas.append((os.path.join(models_dir, name), "models"))

# --- uvicorn / fastapi load a lot of things dynamically. ---
hiddenimports = (
    mp_hiddenimports
    + collect_submodules("uvicorn")
    + [
        "uvicorn.logging",
        "uvicorn.loops",
        "uvicorn.loops.auto",
        "uvicorn.protocols",
        "uvicorn.protocols.http",
        "uvicorn.protocols.http.auto",
        "uvicorn.protocols.websockets",
        "uvicorn.protocols.websockets.auto",
        "uvicorn.lifespan",
        "uvicorn.lifespan.on",
        "anyio._backends._asyncio",
    ]
)

a = Analysis(
    ["main.py"],
    pathex=[os.getcwd()],
    binaries=mp_binaries,
    datas=mp_datas + model_datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=["tkinter", "matplotlib"],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.zipfiles,
    a.datas,
    [],
    name="mouse-backend",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    upx_exclude=[],
    runtime_tmpdir=None,
    console=True,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)
