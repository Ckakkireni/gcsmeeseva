import * as openpgp from "openpgp";

/**
 * @param {Uint8Array} binaryData
 * @param {string} armoredPublicKey
 */
export async function encryptBinaryWithPublicKey(binaryData, armoredPublicKey) {
  const publicKey = await openpgp.readKey({ armoredKey: armoredPublicKey });
  const message = await openpgp.createMessage({ binary: binaryData });
  const encrypted = await openpgp.encrypt({
    message,
    encryptionKeys: publicKey,
    format: "binary",
  });
  return new Uint8Array(encrypted);
}

/**
 * @param {Uint8Array} ciphertext
 * @param {string} armoredPrivateKey
 * @param {string} passphrase
 */
export async function decryptBinaryWithPrivateKey(ciphertext, armoredPrivateKey, passphrase) {
  const privateKey = await openpgp.decryptKey({
    privateKey: await openpgp.readPrivateKey({ armoredKey: armoredPrivateKey }),
    passphrase,
  });
  const message = await openpgp.readMessage({ binaryMessage: ciphertext });
  const { data } = await openpgp.decrypt({
    message,
    decryptionKeys: privateKey,
    format: "binary",
  });
  return new Uint8Array(data);
}

/** ASCII-armored ciphertext alternative attachment. */
export async function encryptBinaryToArmored(binaryData, armoredPublicKey) {
  const publicKey = await openpgp.readKey({ armoredKey: armoredPublicKey });
  const message = await openpgp.createMessage({ binary: binaryData });
  return openpgp.encrypt({ message, encryptionKeys: publicKey, format: "armored" });
}

export async function decryptArmoredToBinary(armored, armoredPrivateKey, passphrase) {
  const privateKey = await openpgp.decryptKey({
    privateKey: await openpgp.readPrivateKey({ armoredKey: armoredPrivateKey }),
    passphrase,
  });
  const message = await openpgp.readMessage({ armoredMessage: armored });
  const { data } = await openpgp.decrypt({
    message,
    decryptionKeys: privateKey,
    format: "binary",
  });
  return new Uint8Array(data);
}