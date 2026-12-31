import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getMemberMenuWithSettings, flattenMenuItems } from "../data/memberMenu.js";
import {
  defaultSettingsMap,
  fetchServiceSettings,
  mergeSettingsMap,
} from "../services/serviceSettingsService.js";

const ServiceSettingsContext = createContext({
  ready: false,
  settingsBySlug: defaultSettingsMap(),
  refresh: async () => {},
});

export function ServiceSettingsProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [settingsBySlug, setSettingsBySlug] = useState(() => defaultSettingsMap());

  const refresh = useCallback(async () => {
    try {
      const remote = await fetchServiceSettings();
      setSettingsBySlug(mergeSettingsMap(remote));
    } catch {
      setSettingsBySlug(defaultSettingsMap());
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({ ready, settingsBySlug, refresh }), [ready, settingsBySlug, refresh]);
  return <ServiceSettingsContext.Provider value={value}>{children}</ServiceSettingsContext.Provider>;
}

export function useServiceSettings() {
  return useContext(ServiceSettingsContext);
}

export function useServiceFee(slug) {
  const { settingsBySlug } = useServiceSettings();
  const row = settingsBySlug[slug];
  if (!row) return null;
  return { amount: row.amount, label: row.label };
}

export function useIsServiceEnabled(slug) {
  const { settingsBySlug, ready } = useServiceSettings();
  if (!ready) return true;
  const row = settingsBySlug[slug];
  return row?.enabled !== false;
}

export function useMemberMenu() {
  const { settingsBySlug } = useServiceSettings();
  return useMemo(() => getMemberMenuWithSettings(settingsBySlug), [settingsBySlug]);
}

export function useFlatMenuItems() {
  const menu = useMemberMenu();
  return useMemo(() => flattenMenuItems(menu), [menu]);
}