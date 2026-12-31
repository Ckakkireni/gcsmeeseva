import { describe, expect, it } from "vitest";
import { generateKeyPair } from "../../shared/crypto/keyGenerationService.js";
import { createArmoredTxtSubmission } from "../../shared/secureArmoredPipeline.js";
import { decryptArmoredToBinary } from "../../shared/crypto/encryptionService.js";
import { extractDecryptedSubmission } from "../../shared/packaging/secureInternalExtract.js";

describe("armored txt alternative", () => {
  it("encrypts to .txt armored payload", async () => {
    const keys = await generateKeyPair({
      name: "Alt",
      email: "alt@test.local",
      passphrase: "alt-passphrase-value-123456!",
    });
    const pkg = await createArmoredTxtSubmission({
      serviceName: "Test",
      fields: { x: "1" },
      documents: [],
      privacyAccepted: true,
      armoredPublicKey: keys.publicKeyArmored,
    });
    expect(pkg.attachmentFilename).toMatch(/\.txt$/);
    const inner = await decryptArmoredToBinary(
      new TextDecoder().decode(Buffer.from(pkg.attachmentBase64, "base64")),
      keys.privateKeyArmored,
      "alt-passphrase-value-123456!",
    );
    const recovered = await extractDecryptedSubmission(inner);
    expect(recovered.fields.x).toBe("1");
  });
});