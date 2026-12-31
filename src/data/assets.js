/**
 * Brand images live under /public (synced from src/assets on build).
 */
const base = import.meta.env.BASE_URL;

export const ASSETS = {
  logo: `${base}gcs-logo.png`,
  heroIllustration: `${base}images/hero-home.png`,
  servicePan: `${base}images/service-pan.svg`,
  serviceRecharge: `${base}images/service-recharge.svg`,
  serviceDocuments: `${base}images/service-documents.svg`,
  serviceVerify: `${base}images/service-verify.svg`,
};