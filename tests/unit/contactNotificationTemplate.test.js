import { describe, expect, it } from "vitest";
import {
  contactMessageId,
  formatContactEmailBody,
  formatContactEmailSubject,
} from "../../shared/appwrite/contactNotificationTemplate.js";

describe("contactNotificationTemplate", () => {
  it("includes enquiry fields in email body", () => {
    const body = formatContactEmailBody({
      enquiryId: "abc123",
      createdAtIso: "2026-12-30T10:00:00.000Z",
      name: "Test User",
      email: "test@example.com",
      phone: "9000000000",
      subject: "Hello",
      message: "Need help with PAN",
    });
    expect(body).toContain("abc123");
    expect(body).toContain("test@example.com");
    expect(body).toContain("Need help with PAN");
  });

  it("formats subject and message id", () => {
    expect(formatContactEmailSubject({ enquiryId: "x", subject: "Hi" })).toMatch(
      /New Order Received – \(Contact – Hi\) – x/,
    );
    expect(contactMessageId("x")).toBe("gcs-contact-x");
  });
});