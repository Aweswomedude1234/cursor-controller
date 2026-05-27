import json
import os
import platform
from pathlib import Path
from typing import Dict, Any, Optional
import logging
from .defaults import DEFAULT_SETTINGS

logger = logging.getLogger(__name__)


class SettingsManager:
    def __init__(self):
        self.settings_path = self._get_settings_path()
        self.settings = DEFAULT_SETTINGS.copy()
        self._ensure_settings_dir()
        self.load()

    def _get_settings_path(self) -> Path:
        """Get platform-specific settings path"""
        if platform.system() == "Windows":
            app_data = os.getenv("APPDATA", os.path.expanduser("~\\AppData\\Roaming"))
            settings_dir = Path(app_data) / "cursor"
        elif platform.system() == "Darwin":  # macOS
            settings_dir = Path.home() / "Library" / "Application Support" / "cursor"
        else:  # Linux
            settings_dir = Path.home() / ".config" / "cursor"

        return settings_dir / "settings.json"

    def _ensure_settings_dir(self):
        """Create settings directory if it doesn't exist"""
        self.settings_path.parent.mkdir(parents=True, exist_ok=True)

    def load(self) -> bool:
        """Load settings from file"""
        try:
            if self.settings_path.exists():
                with open(self.settings_path, "r") as f:
                    loaded = json.load(f)
                    self.settings = {**DEFAULT_SETTINGS, **loaded}
                    logger.info(f"Settings loaded from {self.settings_path}")
                    return True
            else:
                self.save()
                logger.info("Created new settings file with defaults")
                return True
        except Exception as e:
            logger.error(f"Failed to load settings: {e}")
            return False

    def save(self) -> bool:
        """Save settings to file"""
        try:
            with open(self.settings_path, "w") as f:
                json.dump(self.settings, f, indent=2)
            logger.info(f"Settings saved to {self.settings_path}")
            return True
        except Exception as e:
            logger.error(f"Failed to save settings: {e}")
            return False

    def get(self, key: str, default: Any = None) -> Any:
        """Get setting by dot-notation key (e.g., 'hand_tracking.enabled')"""
        keys = key.split(".")
        value = self.settings

        for k in keys:
            if isinstance(value, dict) and k in value:
                value = value[k]
            else:
                return default

        return value

    def set(self, key: str, value: Any) -> bool:
        """Set setting by dot-notation key"""
        keys = key.split(".")
        current = self.settings

        for k in keys[:-1]:
            if k not in current:
                current[k] = {}
            current = current[k]

        current[keys[-1]] = value
        return self.save()

    def update(self, data: Dict[str, Any]) -> bool:
        """Update multiple settings at once"""
        try:
            self.settings.update(data)
            return self.save()
        except Exception as e:
            logger.error(f"Failed to update settings: {e}")
            return False

    def get_all(self) -> Dict[str, Any]:
        """Get all settings"""
        return self.settings.copy()

    def reset_to_defaults(self) -> bool:
        """Reset all settings to defaults"""
        self.settings = DEFAULT_SETTINGS.copy()
        return self.save()

    def get_gesture_binding(self, gesture: str) -> Optional[str]:
        """Get action for a gesture"""
        bindings = self.get("gestures.bindings", [])
        for binding in bindings:
            if binding.get("gesture") == gesture and binding.get("enabled"):
                return binding.get("action")
        return None

    def set_gesture_binding(self, gesture: str, action: str) -> bool:
        """Update gesture binding"""
        bindings = self.get("gestures.bindings", [])
        for binding in bindings:
            if binding.get("gesture") == gesture:
                binding["action"] = action
                binding["enabled"] = action != "none"

        self.settings["gestures"]["bindings"] = bindings
        return self.save()
