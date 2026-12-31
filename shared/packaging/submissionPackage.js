import JSZip from "jszip";
import { SECURITY_LIMITS } from "../validation/securityLimits.js";

function randomReference() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(data) {
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * @param {{ serviceName: string, fields: Record<string, string>, documents: Array<{ docKey: string, originalName: string, data: Uint8Array }>, privacyAccepted: boolean }} input
 */
export async function buildInternalSubmissionZip(input) {
  let totalBytes = 0;
  const docMeta = [];

  for (const doc of input.documents) {
    totalBytes += doc.data.byteLength;
    if (doc.data.byteLength > SECURITY_LIMITS.maxFileBytes) {
      throw new Error(`File exceeds ${SECURITY_LIMITS.maxFileBytes} bytes`);
    }
    const hash = await sha256Hex(doc.data);
    const safeName = doc.docKey.replace(/[^a-z0-9_-]/gi, "_");
    const path = `documents/${safeName}__${doc.originalName.replace(/[/\\]/g, "_")}`;
    docMeta.push({ docKey: doc.docKey, path, originalName: doc.originalName, sha256: hash, size: doc.data.byteLength });
  }

  if (totalBytes > SECURITY_LIMITS.maxTotalOriginalBytes) {
    throw new Error("Combined document size exceeds limit");
  }
  if (input.documents.length > SECURITY_LIMITS.maxFileCount) {
    throw new Error("Too many attachments");
  }

  const referenceId = randomReference();
  const manifest = {
    version: SECURITY_LIMITS.manifestVersion,
    referenceId,
    createdAt: new Date().toISOString(),
    serviceName: input.serviceName,
    privacyAccepted: Boolean(input.privacyAccepted),
    documents: docMeta,
  };

  const formJson = JSON.stringify(input.fields);
  if (new TextEncoder().encode(formJson).byteLength > SECURITY_LIMITS.maxFormJsonBytes) {
    throw new Error("Form data too large");
  }

  const zip = new JSZip();
  zip.file("submission/manifest.json", JSON.stringify(manifest, null, 2));
  zip.file("submission/form-data.json", formJson);
  for (let i = 0; i < input.documents.length; i++) {
    const meta = docMeta[i];
    zip.file(`submission/${meta.path}`, input.documents[i].data);
  }

  const internalZipBytes = await zip.generateAsync({
    type: "uint8array",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  return { referenceId, manifest, internalZipBytes };
}