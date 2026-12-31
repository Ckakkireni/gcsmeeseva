import { describe, expect, it } from "vitest";
import { generateKeyPair } from "../../shared/crypto/keyGenerationService.js";
import { detectAndDecryptSubmission } from "../../shared/decryptPipeline.js";
import { createSecureSubmissionPackage } from "../../shared/securePipeline.js";

const SYNTHETIC_PDF = new TextEncoder().encode("%PDF-1.4 synthetic test document");

describe("secure submission pipeline", () => {
  it("round-trips outer ZIP through encrypt and decrypt", async () => {
    const keys = await generateKeyPair({
      name: "GCS Test",
      email: "test@gcsmeeseva.test",
      passphrase: "test-passphrase-32chars-minimum!!",
    });

    const pkg = await createSecureSubmissionPackage({
      serviceName: "NSDL e-KYC PAN (synthetic)",
      fields: { agentMobile: "9999999999", firstName: "Synthetic" },
      documents: [
        { docKey: "aadhar_card", originalName: "aadhaar-synthetic.pdf", data: SYNTHETIC_PDF },
      ],
      privacyAccepted: true,
      armoredPublicKey: keys.publicKeyArmored,
    });

    expect(pkg.attachmentFilename).toMatch(/^submission-.+\.zip$/);
    expect(pkg.outerZipBytes.byteLength).toBeGreaterThan(0);

    const recovered = await detectAndDecryptSubmission(pkg.outerZipBytes, pkg.attachmentFilename, {
      armoredPrivateKey: keys.privateKeyArmored,
      passphrase: "test-passphrase-32chars-minimum!!",
    });

    expect(recovered.fields.firstName).toBe("Synthetic");
    expect(recovered.documents).toHaveLength(1);
    expect(recovered.documents[0].sha256).toHaveLength(64);
  });

  it("rejects outer ZIP with unexpected entries", async () => {
    const keys = await generateKeyPair({
      name: "GCS Test",
      email: "test2@gcsmeeseva.test",
      passphrase: "another-test-passphrase-value!",
    });
    const pkg = await createSecureSubmissionPackage({
      serviceName: "Test",
      fields: { x: "1" },
      documents: [],
      privacyAccepted: true,
      armoredPublicKey: keys.publicKeyArmored,
    });

    const tampered = new Uint8Array(pkg.outerZipBytes);
    await expect(
      detectAndDecryptSubmission(tampered.slice(0, tampered.length - 4), pkg.attachmentFilename, {
        armoredPrivateKey: keys.privateKeyArmored,
        passphrase: "another-test-passphrase-value!",
      }),
    ).rejects.toThrow();
  });
});