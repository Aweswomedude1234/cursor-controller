import { create } from 'zustand';
import { Settings } from '../types/settings';

interface SettingsState {
  settings: Settings | null;
  loading: boolean;
  error: string | null;
  setSettings: (settings: Settings) => void;
  updateSetting: (key: string, value: any) => Promise<boolean>;
  fetchSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  loading: false,
  error: null,

  setSettings: (settings: Settings) => {
    set({ settings });
  },

  fetchSettings: async () => {
    set({ loading: true });
    try {
      const response = await fetch('http://127.0.0.1:9842/settings');
      const settings = await response.json();
      set({ settings, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch settings' });
      console.error('Failed to fetch settings:', error);
    } finally {
      set({ loading: false });
    }
  },

  updateSetting: async (key: string, value: any) => {
    try {
      const response = await fetch(`http://127.0.0.1:9842/settings/${key}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value }),
      });

      if (response.ok) {
        const data = await response.json();
        set({ settings: data.settings });
        return true;
      }
      return false;
    } catch (error) {
      set({ error: 'Failed to update settings' });
      console.error('Failed to update settings:', error);
      return false;
    }
  },
}));
