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
    const copyTree = (srcDir, destDir) => {
      fs.mkdirSync(destDir, { recursive: true });
      for (const name of fs.readdirSync(srcDir)) {
        const srcPath = path.join(srcDir, name);
        const destPath = path.join(destDir, name);
        if (fs.statSync(srcPath).isDirectory()) {
          copyTree(srcPath, destPath);
          continue;
        }
        if (/\.(svg|png|jpe?g|webp)$/i.test(name)) {
          fs.copyFileSync(srcPath, destPath);
        }
      }
    };
    copyTree(from, to);
  } else {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  }
}

console.log("Synced src/assets → public/");