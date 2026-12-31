import { decryptBinaryWithPrivateKey, decryptArmoredToBinary } from "./crypto/encryptionService.js";
import { extractPgpFromOuterZip } from "./packaging/outerZip.js";
import { extractDecryptedSubmission } from "./packaging/secureInternalExtract.js";

/**
 * Accept outer ZIP, raw PGP binary, or armored TXT/ASC.
 */
export async function decryptSubmissionPayload(input, { armoredPrivateKey, passphrase }) {
  let internalZipBytes;

  if (input.format === "outer-zip") {
    const { pgpBytes } = await extractPgpFromOuterZip(input.data);
    internalZipBytes = await decryptBinaryWithPrivateKey(pgpBytes, armoredPrivateKey, passphrase);
  } else if (input.format === "pgp-binary") {
    internalZipBytes = await decryptBinaryWithPrivateKey(input.data, armoredPrivateKey, passphrase);
  } else if (input.format === "armored") {
    internalZipBytes = await decryptArmoredToBinary(
      new TextDecoder().decode(input.data),
      armoredPrivateKey,
      passphrase,
    );
  } else {
    throw new Error("Unknown payload format");
  }

  return extractDecryptedSubmission(internalZipBytes);
}

export async function detectAndDecryptSubmission(fileBytes, fileName, keys) {
  const lower = (fileName || "").toLowerCase();
  if (lower.endsWith(".zip")) {
    return decryptSubmissionPayload({ format: "outer-zip", data: fileBytes }, keys);
  }
  if (lower.endsWith(".pgp")) {
    return decryptSubmissionPayload({ format: "pgp-binary", data: fileBytes }, keys);
  }
  if (lower.endsWith(".txt") || lower.endsWith(".asc")) {
    return decryptSubmissionPayload({ format: "armored", data: fileBytes }, keys);
  }
  throw new Error("Unsupported file extension");
}