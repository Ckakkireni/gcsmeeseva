import { describe, expect, it } from "vitest";
import { canDownloadSubmission } from "../../src/services/appwrite/adminService.js";

describe("canDownloadSubmission", () => {
  it("allows download when finalized with size", () => {
    expect(
      canDownloadSubmission({ storageFileId: "f1", encryptedFileSize: 100, status: "AVAILABLE" }),
    ).toBe(true);
  });

  it("blocks incomplete uploads", () => {
    expect(
      canDownloadSubmission({ storageFileId: "f1", encryptedFileSize: 0, status: "UPLOADING" }),
    ).toBe(false);
  });
});