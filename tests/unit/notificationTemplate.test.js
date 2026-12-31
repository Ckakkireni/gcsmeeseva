import { describe, expect, it } from "vitest";
import {
  deterministicMessageId,
  formatNotificationBody,
  formatNotificationSubject,
} from "../../shared/appwrite/notificationTemplate.js";

describe("administrator notification template", () => {
  it("includes service type and reference in subject", () => {
    const subject = formatNotificationSubject({
      submissionId: "61ba7988a2a3acd8",
      serviceName: "New PAN NSDL",
    });
    expect(subject).toBe(
      "GCS MeeSeva – New Order Received – (New PAN NSDL) – 61ba7988a2a3acd8",
    );
    expect(subject).not.toMatch(/aadhaar|passport attachment/i);
  });

  it("falls back when service name is missing", () => {
    const subject = formatNotificationSubject({ submissionId: "deadbeef" });
    expect(subject).toContain("(Service application)");
    expect(subject).toContain("deadbeef");
  });

  it("omits confidential customer fields from body", () => {
    const body = formatNotificationBody({
      submissionId: "ref123",
      serviceName: "NSDL New PAN",
      submittedAtIso: "2026-01-01T10:00:00.000Z",
      encryptedFileSize: 2 * 1024 * 1024,
      expiresAtIso: "2026-01-08T10:00:00.000Z",
      dashboardUrl: "https://example.com/admin/login",
    });
    expect(body).toContain("ref123");
    expect(body).toContain("https://example.com/admin/login");
    expect(body).toContain("Service / request type: NSDL New PAN");
    expect(body).not.toMatch(/@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(body).not.toMatch(/aadhaar\s*:\s*\d/i);
  });

  it("uses deterministic message id", () => {
    expect(deterministicMessageId("abc")).toBe("gcs-submission-abc");
  });
});