import JSZip from "jszip";
import { OUTER_ZIP_PGP_NAME_PATTERN, SECURITY_LIMITS } from "../validation/securityLimits.js";

/**
 * Wrap binary OpenPGP ciphertext in a genuine outer ZIP (STORE).
 * @param {string} referenceId
 * @param {Uint8Array} pgpBinary
 */
export async function buildOuterSubmissionZip(referenceId, pgpBinary) {
  if (pgpBinary.byteLength > SECURITY_LIMITS.maxEncryptedPgpBytes) {
    throw new Error("Encrypted payload too large");
  }
  const innerName = `submission-${referenceId}.pgp`;
  if (!OUTER_ZIP_PGP_NAME_PATTERN.test(innerName)) {
    throw new Error("Invalid reference id for attachment name");
  }

  const zip = new JSZip();
  zip.file(innerName, pgpBinary, { compression: "STORE" });
  const outer = await zip.generateAsync({ type: "uint8array", compression: "STORE" });

  if (outer.byteLength > SECURITY_LIMITS.maxOuterZipBytes) {
    throw new Error("Outer ZIP too large");
  }
  return { outerZipBytes: outer, attachmentFilename: `submission-${referenceId}.zip`, innerPgpName: innerName };
}

/**
 * Extract single .pgp payload from outer ZIP (admin / offline).
 * @param {Uint8Array} outerZipBytes
 */
export async function extractPgpFromOuterZip(outerZipBytes) {
  if (outerZipBytes.byteLength > SECURITY_LIMITS.maxOuterZipBytes) {
    throw new Error("Outer ZIP too large");
  }
  const zip = await JSZip.loadAsync(outerZipBytes);
  const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
  if (names.length !== 1) {
    throw new Error("Outer ZIP must contain exactly one file");
  }
  const name = names[0];
  if (!name.toLowerCase().endsWith(".pgp")) {
    throw new Error("Outer ZIP entry must be a .pgp file");
  }
  if (zip.files[name].name.includes("..") || name.includes("/") || name.includes("\\")) {
    throw new Error("Invalid entry path in outer ZIP");
  }
  const data = await zip.file(name).async("uint8array");
  return { pgpBytes: data, innerName: name };
}