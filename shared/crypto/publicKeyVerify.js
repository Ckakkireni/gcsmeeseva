import * as openpgp from "openpgp";

export async function getPublicKeyFingerprint(armoredPublicKey) {
  const key = await openpgp.readKey({ armoredKey: armoredPublicKey });
  return key.getFingerprint().toUpperCase();
}

export async function assertExpectedPublicKeyFingerprint(armoredPublicKey, expectedFingerprint) {
  const expected = String(expectedFingerprint || "")
    .replace(/\s/g, "")
    .toUpperCase();
  if (!expected) return;
  const actual = await getPublicKeyFingerprint(armoredPublicKey);
  if (actual !== expected) {
    throw new Error("Recipient public key fingerprint does not match configuration.");
  }
}