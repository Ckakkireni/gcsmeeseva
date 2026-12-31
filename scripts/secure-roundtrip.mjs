import { generateKeyPair } from "../shared/crypto/keyGenerationService.js";
import { detectAndDecryptSubmission } from "../shared/decryptPipeline.js";
import { createSecureSubmissionPackage } from "../shared/securePipeline.js";

/** Total original payload sizes; large totals use multiple files under per-file limit (2 MB). */
const sizeScenarios = [
  { label: "100 KB", parts: [100 * 1024] },
  { label: "500 KB", parts: [500 * 1024] },
  { label: "1 MB", parts: [1024 * 1024] },
  { label: "2 MB", parts: [2 * 1024 * 1024] },
  { label: "3 MB total", parts: [1536 * 1024, 1536 * 1024] },
  { label: "5 MB total", parts: [2 * 1024 * 1024, 2 * 1024 * 1024, 1024 * 1024] },
];
const passphrase = "local-poc-passphrase-value-123456!";

const keys = await generateKeyPair({
  name: "GCS POC",
  email: "poc@gcsmeeseva.test",
  passphrase,
});

console.log("Test public key fingerprint:", keys.fingerprint);
console.log("---");

function fillRandom(bytes) {
  const max = 65536;
  for (let offset = 0; offset < bytes.length; offset += max) {
    const slice = bytes.subarray(offset, Math.min(offset + max, bytes.length));
    crypto.getRandomValues(slice);
  }
}

for (const scenario of sizeScenarios) {
  const documents = scenario.parts.map((size, index) => {
    const data = new Uint8Array(size);
    fillRandom(data);
    return { docKey: `synthetic_${index}`, originalName: `blob-${index}-${size}.bin`, data };
  });
  const totalOriginal = scenario.parts.reduce((a, b) => a + b, 0);

  const t0 = performance.now();
  const pkg = await createSecureSubmissionPackage({
    serviceName: "Synthetic size test",
    fields: { note: scenario.label },
    documents,
    privacyAccepted: true,
    armoredPublicKey: keys.publicKeyArmored,
  });
  const encryptMs = performance.now() - t0;

  const requestBytes = new TextEncoder().encode(
    JSON.stringify({
      referenceId: pkg.referenceId,
      turnstileToken: "test",
      attachmentFilename: pkg.attachmentFilename,
      attachmentBase64: pkg.attachmentBase64,
    }),
  ).byteLength;

  const d0 = performance.now();
  const recovered = await detectAndDecryptSubmission(pkg.outerZipBytes, pkg.attachmentFilename, {
    armoredPrivateKey: keys.privateKeyArmored,
    passphrase,
  });
  const decryptMs = performance.now() - d0;

  console.log({
    scenario: scenario.label,
    originalBytes: totalOriginal,
    internalZipBytes: pkg.internalZipBytes.byteLength,
    pgpBytes: pkg.pgpBinary.byteLength,
    outerZipBytes: pkg.outerZipBytes.byteLength,
    base64Chars: pkg.attachmentBase64.length,
    requestJsonBytes: requestBytes,
    encryptMs: Math.round(encryptMs),
    decryptMs: Math.round(decryptMs),
    recoveredDocs: recovered.documents.length,
  });
}