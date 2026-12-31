import fs from "node:fs";
import path from "node:path";

const groups = [
  "pan-services",
  "tax-returns",
  "tax-registration",
  "pan-find",
  "citizen-services",
  "document-services",
  "verification",
];

const outDir = path.join(process.env.USERPROFILE ?? "", ".playwright-mcp");
fs.mkdirSync(outDir, { recursive: true });

const runnerPath = path.join(import.meta.dirname, "..", "e2e", "mcp-run-sidebar-services.mjs");
const runnerBody = fs.readFileSync(runnerPath, "utf8").replace(/^async \(page\) => \{/, "").replace(/\}\s*$/, "");
const template = (groupId) => `async (page) => {
${runnerBody
  .replace(
    "const items = menu.groups",
    `let items = menu.groups`,
  )
  .replace(
    ");\n\n  const results = [];",
    `);\n  items = items.filter((i) => i.groupId === "${groupId}");\n\n  const results = [];`,
  )}
}`;

for (const id of groups) {
  const file = path.join(outDir, `walk-${id}.mjs`);
  fs.writeFileSync(file, template(id), "utf8");
  console.log("wrote", file);
}