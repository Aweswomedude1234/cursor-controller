import os
import sys


def resource_path(relative: str) -> str:
    """Resolve a path to a bundled resource.

    Works both when running from source and when frozen by PyInstaller,
    where data files are unpacked into sys._MEIPASS.
    """
    if hasattr(sys, "_MEIPASS"):
        base = sys._MEIPASS
    else:
        base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(base, relative)


def model_path(filename: str) -> str:
    """Resolve a MediaPipe model file inside the models directory."""
    return resource_path(os.path.join("models", filename))
