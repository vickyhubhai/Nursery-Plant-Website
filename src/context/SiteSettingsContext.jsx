import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { defaultSiteSettings } from "@/data/content";
import { fetchSiteSettings } from "@/services/api";

const SiteSettingsContext = createContext({
  settings: defaultSiteSettings,
  refreshSettings: async () => {},
});

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSiteSettings);

  const refreshSettings = useCallback(async (signal) => {
    try {
      const next = await fetchSiteSettings({ signal });
      setSettings(next);
    } catch {
      // Fallback remains defaultSiteSettings
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refreshSettings(controller.signal);
    return () => controller.abort();
  }, [refreshSettings]);

  return (
    <SiteSettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
