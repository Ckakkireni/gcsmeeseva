import { describe, expect, it } from "vitest";
import { verifyHcaptcha } from "../../appwrite/functions/secure-submission-api/src/hcaptcha.js";
import { LOCALHOST_CAPTCHA_BYPASS_TOKEN } from "../../shared/captcha/localhostBypass.js";

describe("verifyHcaptcha", () => {
  it("accepts localhost bypass token when function bypass is enabled", async () => {
    const prev = process.env.HCAPTCHA_BYPASS_LOCALHOST;
    process.env.HCAPTCHA_BYPASS_LOCALHOST = "true";
    try {
      const res = await verifyHcaptcha(LOCALHOST_CAPTCHA_BYPASS_TOKEN, "");
      expect(res.ok).toBe(true);
    } finally {
      if (prev === undefined) delete process.env.HCAPTCHA_BYPASS_LOCALHOST;
      else process.env.HCAPTCHA_BYPASS_LOCALHOST = prev;
    }
  });

  it("rejects bypass token when bypass flag is off", async () => {
    const prev = process.env.HCAPTCHA_BYPASS_LOCALHOST;
    delete process.env.HCAPTCHA_BYPASS_LOCALHOST;
    try {
      const res = await verifyHcaptcha(LOCALHOST_CAPTCHA_BYPASS_TOKEN, "");
      expect(res.ok).toBe(false);
    } finally {
      if (prev !== undefined) process.env.HCAPTCHA_BYPASS_LOCALHOST = prev;
    }
  });
});