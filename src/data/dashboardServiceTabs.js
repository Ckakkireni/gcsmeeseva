import { flattenMenuItems } from "./memberMenu.js";

export function buildDashboardTabs(menu) {
  return [{ id: "all", label: "All Services" }, ...menu.map((group) => ({ id: group.id, label: group.label }))];
}

/** Same entries as the sidebar (enabled groups/items only), preserving menu order. */
export function servicesForTab(tabId, menu) {
  const items = flattenMenuItems(menu);
  if (tabId === "all") return items;
  return items.filter((item) => item.groupId === tabId);
}

export function dashboardItemHref(item) {
  return `/dashboard/m/${item.slug}`;
}