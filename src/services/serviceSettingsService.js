import payment from "../data/payment.json";
import menuData from "../data/memberMenu.json";
import { executeSubmissionFunction } from "./appwrite/functionExec.js";
import { isAppwriteConfigured } from "./appwrite/config.js";

/** @typedef {{ serviceSlug: string; label: string; amountInr: number; enabled: boolean; updatedAt?: string | null }} ServiceSetting */

/** @returns {Record<string, { amount: number; label: string; enabled?: boolean }>} */
export function defaultSettingsMap() {
  const fees = payment.serviceFees ?? {};
  /** @type {Record<string, { amount: number; label: string; enabled: boolean }>} */
  const map = {};
  for (const group of menuData.groups) {
    for (const item of group.items) {
      const fee = fees[item.slug];
      map[item.slug] = {
        amount: fee?.amount ?? 0,
        label: fee?.label ?? item.label,
        enabled: item.enabled !== false,
      };
    }
  }
  for (const [slug, fee] of Object.entries(fees)) {
    if (!map[slug]) {
      map[slug] = { amount: fee.amount ?? 0, label: fee.label ?? slug, enabled: true };
    }
  }
  return map;
}

/** @returns {Promise<ServiceSetting[]>} */
export async function fetchServiceSettings() {
  if (!isAppwriteConfigured()) return [];
  const body = await executeSubmissionFunction({ action: "service-settings-list" });
  return Array.isArray(body.items) ? body.items : [];
}

/** @param {ServiceSetting[]} items */
export async function saveServiceSettings(items) {
  return executeSubmissionFunction({ action: "service-settings-upsert", items });
}

/** @param {ServiceSetting[]} remote */
export function mergeSettingsMap(remote) {
  const base = defaultSettingsMap();
  const bySlug = Object.fromEntries(remote.map((r) => [r.serviceSlug, r]));
  /** @type {Record<string, { amount: number; label: string; enabled: boolean }>} */
  const merged = {};
  const slugs = new Set([...Object.keys(base), ...Object.keys(bySlug)]);
  for (const slug of slugs) {
    const b = base[slug];
    const r = bySlug[slug];
    merged[slug] = {
      amount: r ? Number(r.amountInr) || 0 : (b?.amount ?? 0),
      label: r?.label?.trim() || b?.label || slug,
      enabled: r ? r.enabled !== false : (b?.enabled ?? true),
    };
  }
  return merged;
}