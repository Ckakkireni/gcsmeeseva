import fs from "node:fs";
import path from "node:path";
import { generateKeyPair } from "../shared/crypto/keyGenerationService.js";

const outDir = path.resolve(import.meta.dirname, "../test/secure-poc");
const keyPath = path.join(outDir, "poc-keys.json");

fs.mkdirSync(outDir, { recursive: true });

const passphrase = process.env.POC_KEY_PASSPHRASE || "gcs-phase2-synthetic-passphrase!!";
const keys = await generateKeyPair({
  name: "GCS Phase 2 POC",
  email: "phase2-poc@gcsmeeseva.test",
  passphrase,
});

const payload = {
  createdAt: new Date().toISOString(),
  passphraseHint: "Set POC_KEY_PASSPHRASE or default in phase2-generate-keys.mjs source",
  fingerprint: keys.fingerprint,
  publicKeyArmored: keys.publicKeyArmored,
  privateKeyArmored: keys.privateKeyArmored,
};

fs.writeFileSync(keyPath, JSON.stringify(payload, null, 2));
fs.writeFileSync(path.join(outDir, "gcs-recipient-public-key.asc"), keys.publicKeyArmored);
console.log("Wrote test/secure-poc/poc-keys.json (gitignored) and public key .asc for local copy to public/");
console.log("Public key fingerprint:", keys.fingerprint);