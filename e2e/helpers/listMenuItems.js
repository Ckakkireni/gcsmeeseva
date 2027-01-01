import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const menuData = require("../../src/data/memberMenu.json");

function isEnabled(entry) {
  return entry?.enabled !== false;
}

/** All enabled sidebar / tile items with group metadata. */
export function listEnabledMenuItems() {
  return menuData.groups
    .filter(isEnabled)
    .flatMap((g) =>
      g.items.filter(isEnabled).map((item) => ({
        ...item,
        groupId: g.id,
        groupLabel: g.label,
      })),
    );
}

export function listEnabledFormSlugsFromMenu() {
  return listEnabledMenuItems().filter((i) => i.type === "form").map((i) => i.slug);
}