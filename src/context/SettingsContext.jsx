import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const SettingsContext = createContext();

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/content/settings');
      if (!res.ok) return;
      const data = await res.json();
      if (data && typeof data === 'object') {
        const inner =
          data.settings && typeof data.settings === 'object'
            ? {
                mapsLink: '',
                mapsEmbed: '',
                ...data.settings,
              }
            : { mapsLink: '', mapsEmbed: '' };
        setSettings({ ...data, settings: inner });
      } else {
        setSettings(data);
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
