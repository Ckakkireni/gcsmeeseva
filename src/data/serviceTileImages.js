const BASE = "/images/tiles/services";
const LEGACY = "/images/tiles";

/** Slugs with PNG art under public/images/tiles/services (synced from src/assets). */
const SERVICE_PNG_SLUGS = [
  "nsdl-ekyc-pan",
  "ekyc-pan-list",
  "paam-new-pan",
  "paam-correction-pan",
  "paam-list",
  "pan-card-assist",
  "nri-pan-card",
  "track-pan",
  "gst-return-filing",
  "income-tax-filing",
  "tds-filing",
  "esi-pf-filing",
  "firm-registration",
  "gst-enrollment",
  "gst-registration",
  "labour-license",
  "trade-license",
  "food-license",
  "ssi-msme-registration",
  "esi-pf-registration",
  "gst-list",
  "pan-find-aadhaar",
  "pan-detail",
  "pan-by-mobile",
  "pan-find-list",
  "passport-application",
  "hindu-marriage-registration",
  "kalyana-laxmi",
  "pf-online-services",
  "voter-id-services",
  "pvc-card-printing",
  "self-ink-stamps",
  "aadhaar-pvc",
  "rc-pdf-request",
  "rc-report-list",
  "dl-request",
  "dl-report-list",
  "voter-pdf",
  "voter-pdf-list",
  "voter-link",
  "epan-copy",
  "epan-list",
  "ap-rice-card",
  "ap-rice-card-list",
  "tg-rice-card",
  "tg-rice-card-list",
  "credit-report",
  "passport-verification",
  "find-address",
  "mobile-data",
  "gst-info",
  "all-data-list",
];

/** @type {Record<string, string>} */
const TILE_BY_SLUG = Object.fromEntries(
  SERVICE_PNG_SLUGS.map((slug) => [slug, `${BASE}/${slug}.png`]),
);

/** Legacy SVG tiles for slugs without bespoke PNGs. */
Object.assign(TILE_BY_SLUG, {
  "uti-pan-apply": `${LEGACY}/pan-card.svg`,
  "uti-pan-list": `${LEGACY}/pan-card.svg`,
  "nsdl-paperless-pan": `${BASE}/nsdl-ekyc-pan.png`,
  "uti-ekyc-pan": `${BASE}/nsdl-ekyc-pan.png`,
  "pan-number-find": `${BASE}/pan-find-aadhaar.png`,
  "mobile-recharge": `${LEGACY}/mobile-wallet.svg`,
  "dth-recharge": `${LEGACY}/mobile-wallet.svg`,
  "mobile-dth-recharge": `${LEGACY}/mobile-wallet.svg`,
  "image-resizer": `${LEGACY}/tools.svg`,
  "file-converter": `${LEGACY}/tools.svg`,
  "passport-photo": `${LEGACY}/tools.svg`,
  "bg-removal": `${LEGACY}/tools.svg`,
});

/** @type {Record<string, string>} */
const TILE_BY_GROUP = {
  "pan-services": `${BASE}/nsdl-ekyc-pan.png`,
  "pan-find": `${BASE}/pan-find-aadhaar.png`,
  "tax-returns": `${BASE}/gst-return-filing.png`,
  "document-services": `${BASE}/rc-pdf-request.png`,
  "citizen-services": `${BASE}/passport-application.png`,
  verification: `${BASE}/credit-report.png`,
  recharge: `${LEGACY}/mobile-wallet.svg`,
  "tax-registration": `${BASE}/gst-registration.png`,
  utilities: `${LEGACY}/tools.svg`,
};

export function resolveTileImage(slug, groupId) {
  return TILE_BY_SLUG[slug] ?? TILE_BY_GROUP[groupId] ?? `${BASE}/gst-return-filing.png`;
}