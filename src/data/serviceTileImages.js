const BASE = "/images/tiles";

/** @type {Record<string, string>} */
const TILE_BY_SLUG = {
  "paam-new-pan": `${BASE}/pan-card.svg`,
  "paam-correction-pan": `${BASE}/pan-card.svg`,
  "nsdl-ekyc-pan": `${BASE}/pan-card.svg`,
  "uti-pan-apply": `${BASE}/pan-card.svg`,
  "track-pan": `${BASE}/pan-card.svg`,
  "nri-pan-card": `${BASE}/pan-card.svg`,
  "nsdl-paperless-pan": `${BASE}/pan-card.svg`,
  "uti-ekyc-pan": `${BASE}/pan-card.svg`,
  "pan-find-aadhaar": `${BASE}/gov-id.svg`,
  "pan-detail": `${BASE}/gov-id.svg`,
  "pan-by-mobile": `${BASE}/mobile-wallet.svg`,
  "pan-number-find": `${BASE}/gov-id.svg`,
  "gst-return-filing": `${BASE}/document.svg`,
  "income-tax-filing": `${BASE}/document.svg`,
  "tds-filing": `${BASE}/document.svg`,
  "esi-pf-filing": `${BASE}/document.svg`,
  "gst-registration": `${BASE}/document.svg`,
  "gst-enrollment": `${BASE}/document.svg`,
  "firm-registration": `${BASE}/document.svg`,
  "labour-license": `${BASE}/document.svg`,
  "trade-license": `${BASE}/document.svg`,
  "food-license": `${BASE}/document.svg`,
  "ssi-msme-registration": `${BASE}/document.svg`,
  "passport-application": `${BASE}/gov-id.svg`,
  "voter-id-services": `${BASE}/gov-id.svg`,
  "pvc-card-printing": `${BASE}/gov-id.svg`,
  "aadhaar-pvc": `${BASE}/gov-id.svg`,
  "rc-pdf-request": `${BASE}/vehicle.svg`,
  "dl-request": `${BASE}/vehicle.svg`,
  "voter-pdf": `${BASE}/gov-id.svg`,
  "voter-link": `${BASE}/gov-id.svg`,
  "epan-copy": `${BASE}/pan-card.svg`,
  "ap-rice-card": `${BASE}/gov-id.svg`,
  "tg-rice-card": `${BASE}/gov-id.svg`,
  "credit-report": `${BASE}/verify-shield.svg`,
  "passport-verification": `${BASE}/verify-shield.svg`,
  "find-address": `${BASE}/verify-shield.svg`,
  "gst-info": `${BASE}/verify-shield.svg`,
  "mobile-recharge": `${BASE}/mobile-wallet.svg`,
  "dth-recharge": `${BASE}/mobile-wallet.svg`,
  "mobile-dth-recharge": `${BASE}/mobile-wallet.svg`,
  "image-resizer": `${BASE}/tools.svg`,
  "file-converter": `${BASE}/tools.svg`,
  "passport-photo": `${BASE}/tools.svg`,
  "bg-removal": `${BASE}/tools.svg`,
};

/** @type {Record<string, string>} */
const TILE_BY_GROUP = {
  "pan-services": `${BASE}/pan-card.svg`,
  "pan-find": `${BASE}/gov-id.svg`,
  "tax-returns": `${BASE}/document.svg`,
  "document-services": `${BASE}/document.svg`,
  "citizen-services": `${BASE}/gov-id.svg`,
  verification: `${BASE}/verify-shield.svg`,
  recharge: `${BASE}/mobile-wallet.svg`,
  "tax-registration": `${BASE}/document.svg`,
  utilities: `${BASE}/tools.svg`,
};

export function resolveTileImage(slug, groupId) {
  return TILE_BY_SLUG[slug] ?? TILE_BY_GROUP[groupId] ?? `${BASE}/document.svg`;
}