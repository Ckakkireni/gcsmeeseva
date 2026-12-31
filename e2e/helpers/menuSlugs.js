import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const menuData = require("../../src/data/memberMenu.json");

function isEnabled(entry) {
  return entry?.enabled !== false;
}

export function listEnabledFormSlugs() {
  return menuData.groups
    .filter(isEnabled)
    .flatMap((group) => group.items.filter((item) => isEnabled(item) && item.type === "form"))
    .map((item) => item.slug);
}

export const PUBLIC_SERVICE_SLUGS = [
  "nsdl-paperless-pan",
  "uti-ekyc-pan",
  "pan-number-find",
  "mobile-dth-recharge",
  "document-services",
  "verification-services",
];