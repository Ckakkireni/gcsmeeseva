import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(import.meta.dirname, "../test/secure-poc");
const jsonPath = path.join(outDir, "poc-keys.json");
const ascPath = path.join(outDir, "gcs-poc-private-key.asc");

if (!fs.existsSync(jsonPath)) {
  console.error("Missing test/secure-poc/poc-keys.json — run: node scripts/phase2-generate-keys.mjs");
  process.exit(1);
}

const keys = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
const armored = keys.privateKeyArmored?.trim();
if (!armored?.includes("BEGIN PGP PRIVATE KEY BLOCK")) {
  console.error("poc-keys.json has no privateKeyArmored field.");
  process.exit(1);
}

fs.writeFileSync(ascPath, `${armored}\n`, "utf8");
console.log("Wrote", ascPath, "(gitignored — use in offline manager file picker)");
console.log("Fingerprint:", keys.fingerprint);
console.log("Passphrase: see scripts/phase2-generate-keys.mjs default or POC_KEY_PASSPHRASE used at generation.");