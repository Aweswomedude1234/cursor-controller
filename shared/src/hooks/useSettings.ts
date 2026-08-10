import { useEffect } from 'react';
import { useSettingsStore } from '../store/settingsSlice';

export const useSettings = () => {
  const { settings, loading, error, fetchSettings, updateSetting } = useSettingsStore();

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return {
    settings,
    loading,
    error,
    updateSetting,
    refetch: fetchSettings,
  };
};
