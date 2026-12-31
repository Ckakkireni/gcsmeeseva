import JSZip from "jszip";
import { SECURITY_LIMITS } from "../validation/securityLimits.js";

/**
 * Bounded extraction of decrypted internal submission ZIP.
 * @param {Uint8Array} internalZipBytes
 */
export async function extractDecryptedSubmission(internalZipBytes) {
  if (internalZipBytes.byteLength > SECURITY_LIMITS.maxDecompressedArchiveBytes) {
    throw new Error("Internal archive too large");
  }
  const zip = await JSZip.loadAsync(internalZipBytes);
  const fileNames = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
  if (fileNames.length > SECURITY_LIMITS.maxArchiveEntries) {
    throw new Error("Too many entries in internal archive");
  }
  for (const name of fileNames) {
    if (name.includes("..") || name.startsWith("/") || /\.zip$/i.test(name)) {
      throw new Error("Disallowed internal archive entry");
    }
    if (!name.startsWith("submission/")) {
      throw new Error("Unexpected path in internal archive");
    }
  }
  const manifestRaw = await zip.file("submission/manifest.json")?.async("string");
  const formRaw = await zip.file("submission/form-data.json")?.async("string");
  if (!manifestRaw || !formRaw) {
    throw new Error("Missing manifest or form data");
  }
  const manifest = JSON.parse(manifestRaw);
  const fields = JSON.parse(formRaw);

  const documents = [];
  for (const doc of manifest.documents ?? []) {
    const path = `submission/${doc.path}`;
    const entry = zip.file(path);
    if (!entry) throw new Error(`Missing document: ${doc.docKey}`);
    const data = await entry.async("uint8array");
    if (data.byteLength !== doc.size) {
      throw new Error(`Size mismatch for ${doc.docKey}`);
    }
    const hash = await crypto.subtle.digest("SHA-256", data);
    const hex = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
    if (hex !== doc.sha256) {
      throw new Error(`Hash mismatch for ${doc.docKey}`);
    }
    documents.push({ ...doc, data });
  }

  return { manifest, fields, documents };
}