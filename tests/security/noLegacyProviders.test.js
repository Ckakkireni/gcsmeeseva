import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");

function walk(dir, acc = []) {
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    if (name.name === "node_modules" || name.name === "dist" || name.name === "worker") continue;
    const full = path.join(dir, name.name);
    if (name.isDirectory()) walk(full, acc);
    else if (/\.(js|jsx|ts|tsx)$/.test(name.name)) acc.push(full);
  }
  return acc;
}

const FORBIDDEN = [
  /formsubmit\.co/i,
  /VITE_SECURE_SUBMISSION_ENABLED/,
  /VITE_TURNSTILE_SITE_KEY/,
  /BREVO_API_KEY/,
  /challenges\.cloudflare\.com\/turnstile/,
];

describe("no legacy submission providers in source", () => {
  it("does not reference FormSubmit, Brevo, Turnstile, or secure feature flag", () => {
    const files = walk(path.join(ROOT, "src")).concat(walk(path.join(ROOT, "shared")));
    const hits = [];
    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      for (const pattern of FORBIDDEN) {
        if (pattern.test(text)) hits.push(`${file}: ${pattern}`);
      }
    }
    expect(hits).toEqual([]);
  });
});