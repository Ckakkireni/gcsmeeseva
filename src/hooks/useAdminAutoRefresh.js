import { useEffect } from "react";

/** @typedef {{ label: string, ms: number }} AdminRefreshInterval */

export const ADMIN_REFRESH_INTERVALS = [
  { label: "Off", ms: 0 },
  { label: "1 min", ms: 60_000 },
  { label: "5 min", ms: 300_000 },
  { label: "10 min", ms: 600_000 },
  { label: "1 hour", ms: 3_600_000 },
];

export function useAdminAutoRefresh(callback, intervalMs) {
  useEffect(() => {
    if (!intervalMs) return undefined;
    const id = setInterval(() => {
      callback();
    }, intervalMs);
    return () => clearInterval(id);
  }, [callback, intervalMs]);
}