import menuData from "./memberMenu.json";

function isEnabled(entry) {
  return entry?.enabled !== false;
}

/** Sidebar menu — edit `memberMenu.json` and set `enabled: false` to hide a group or item. */
export function getMemberMenu() {
  return menuData.groups
    .filter(isEnabled)
    .map((group) => ({
      ...group,
      items: group.items.filter(isEnabled),
    }))
    .filter((group) => group.items.length > 0);
}

export const MEMBER_MENU = getMemberMenu();

/** Apply Appwrite pricing portal flags (still respects JSON `enabled: false`). */
export function getMemberMenuWithSettings(settingsBySlug) {
  if (!settingsBySlug) return MEMBER_MENU;
  return MEMBER_MENU.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      const remote = settingsBySlug[item.slug];
      if (remote && remote.enabled === false) return false;
      return true;
    }),
  })).filter((group) => group.items.length > 0);
}

export function flattenMenuItems(menu = MEMBER_MENU) {
  return menu.flatMap((group) =>
    group.items.map((item) => ({ ...item, group: group.label, groupId: group.id })),
  );
}

export function findMenuItem(slug, menu = MEMBER_MENU) {
  return flattenMenuItems(menu).find((item) => item.slug === slug);
}

export function isExternalMenuItem(item) {
  return item?.type === "external" && typeof item.href === "string" && item.href.startsWith("https://");
}