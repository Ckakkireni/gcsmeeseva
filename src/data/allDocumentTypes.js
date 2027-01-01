import { DOCUMENT_LABELS } from "./servicesCatalog.js";

/** All document type keys offered in the “additional documents” picker (sorted for dropdowns). */
export const ALL_DOCUMENT_TYPE_KEYS = Object.keys(DOCUMENT_LABELS).sort((a, b) =>
  (DOCUMENT_LABELS[a] ?? a).localeCompare(DOCUMENT_LABELS[b] ?? b),
);

export const ADDITIONAL_DOCUMENT_MAX_FILES = 10;