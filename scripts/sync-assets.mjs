import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const pairs = [
  ["src/assets/gcs-logo.png", "public/gcs-logo.png"],
  ["src/assets/images", "public/images"],
];

for (const [fromRel, toRel] of pairs) {
  const from = path.join(root, fromRel);
  const to = path.join(root, toRel);
  if (!fs.existsSync(from)) continue;
  if (fs.statSync(from).isDirectory()) {
    fs.mkdirSync(to, { recursive: true });
    for (const name of fs.readdirSync(from)) {
      if (/\.(svg|png|jpe?g|webp)$/i.test(name)) {
        fs.copyFileSync(path.join(from, name), path.join(to, name));
      }
    }
  } else {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  }
}

console.log("Synced src/assets → public/");