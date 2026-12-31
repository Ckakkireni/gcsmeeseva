import { COMPANY } from "../data/company";

export function whatsappChatUrl(text = "") {
  const digits = (COMPANY.whatsapp || COMPANY.phoneTel).replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;
  if (!text.trim()) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function paymentFollowUpMessage(serviceName) {
  return `Hello ${COMPANY.shortName}, I completed payment for: ${serviceName}. Sharing payment screenshot.`;
}