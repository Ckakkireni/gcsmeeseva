import { describe, expect, it } from "vitest";
import { createUploadToken, verifyUploadToken } from "../../shared/appwrite/uploadAuthorization.js";

const SECRET = "test-upload-secret-at-least-32-chars-long!!";

describe("upload authorization tokens", () => {
  it("creates and verifies a bounded upload token", async () => {
    const expiresAtMs = Date.now() + 60_000;
    const token = await createUploadToken({
      submissionId: "abc123",
      storageFileId: "file1",
      expiresAtMs,
      maxBytes: 1024,
      secret: SECRET,
    });
    const verified = await verifyUploadToken(token, SECRET);
    expect(verified.ok).toBe(true);
    if (verified.ok) {
      expect(verified.submissionId).toBe("abc123");
      expect(verified.maxBytes).toBe(1024);
    }
  });

  it("rejects tampered tokens", async () => {
    const token = await createUploadToken({
      submissionId: "abc123",
      storageFileId: "file1",
      expiresAtMs: Date.now() + 60_000,
      maxBytes: 1024,
      secret: SECRET,
    });
    const bad = token.replace("abc123", "tampered");
    const verified = await verifyUploadToken(bad, SECRET);
    expect(verified.ok).toBe(false);
  });
});