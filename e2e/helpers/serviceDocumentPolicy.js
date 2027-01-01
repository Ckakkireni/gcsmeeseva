import { PAN_NEW_DOCUMENT_KEYS } from "../../src/data/panApplicationDocuments.js";
import { MEMBER_FORMS } from "../../src/data/memberForms.js";
import { listEnabledFormSlugsFromMenu } from "./listMenuItems.js";

/** Slugs where client blocks submit when PAN document set is incomplete. */
export const PAN_DOCUMENT_VALIDATED_SLUGS = new Set(["nsdl-ekyc-pan", "uti-pan-apply"]);

/**
 * @param {string} slug
 * @param {{ documents?: string[] }} config
 */
export function documentPolicyFor(slug, config) {
  const slots = config?.documents ?? [];
  if (PAN_DOCUMENT_VALIDATED_SLUGS.has(slug)) {
    return { slots: slug === "nsdl-ekyc-pan" ? PAN_NEW_DOCUMENT_KEYS : slots, enforcement: "pan_validator" };
  }
  if (slots.length > 0) {
    return { slots, enforcement: "required_slots" };
  }
  return { slots: [], enforcement: "none" };
}

export function allEnabledFormPolicies() {
  return listEnabledFormSlugsFromMenu()
    .filter((slug) => MEMBER_FORMS[slug])
    .map((slug) => ({
      slug,
      config: MEMBER_FORMS[slug],
      policy: documentPolicyFor(slug, MEMBER_FORMS[slug]),
    }));
}