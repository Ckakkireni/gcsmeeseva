import * as openpgp from "openpgp";

/**
 * Generate test or admin key pair (browser or Node).
 * @param {{ name: string, email: string, passphrase: string, expirationTime?: number }} opts
 */
export async function generateKeyPair(opts) {
  const { privateKey, publicKey, revocationCertificate } = await openpgp.generateKey({
    type: "rsa",
    rsaBits: 3072,
    userIDs: [{ name: opts.name, email: opts.email }],
    passphrase: opts.passphrase,
    keyExpirationTime: opts.expirationTime ?? 2 * 365 * 24 * 60 * 60,
    format: "armored",
  });
  const pub = await openpgp.readKey({ armoredKey: publicKey });
  return {
    publicKeyArmored: publicKey,
    privateKeyArmored: privateKey,
    revocationCertificateArmored: revocationCertificate,
    fingerprint: pub.getFingerprint().toUpperCase(),
  };
}