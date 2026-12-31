import fs from "node:fs";
import path from "node:path";

/** Load worker/.dev.vars into process.env (does not log values). */
export function loadWranglerDevVars(cwd = process.cwd()) {
  const file = path.join(cwd, "worker", ".dev.vars");
  if (!fs.existsSync(file)) return false;
  const text = fs.readFileSync(file, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
  return true;
}