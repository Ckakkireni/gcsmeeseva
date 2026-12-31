import { describe, expect, it } from "vitest";
import { createSecureBinarySubmission } from "../../shared/securePipeline.js";
import { decryptSubmissionPayload } from "../../shared/decryptPipeline.js";
import { generateKeyPair } from "../../shared/crypto/keyGenerationService.js";

describe("binary Appwrite submission pipeline", () => {
  it("round-trips binary PGP without outer ZIP", async () => {
    const keys = await generateKeyPair({
      name: "Test",
      email: "test@gcs.test",
      passphrase: "test-passphrase-value-123456!",
    });
    const pkg = await createSecureBinarySubmission({
      serviceName: "Unit test",
      fields: { name: "Synthetic" },
      documents: [
        {
          docKey: "photo",
          originalName: "sample.txt",
          data: new TextEncoder().encode("hello"),
        },
      ],
      privacyAccepted: true,
      armoredPublicKey: keys.publicKeyArmored,
    });
    expect(pkg.pgpBinary.byteLength).toBeGreaterThan(0);
    expect(pkg.attachmentFilename).toMatch(/\.pgp$/);
    const decrypted = await decryptSubmissionPayload(
      { format: "pgp-binary", data: pkg.pgpBinary },
      { armoredPrivateKey: keys.privateKeyArmored, passphrase: "test-passphrase-value-123456!" },
    );
    expect(decrypted.fields.name).toBe("Synthetic");
  });
});