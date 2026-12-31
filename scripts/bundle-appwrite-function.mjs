#!/usr/bin/env node
/**
 * Bundle an Appwrite function (with ../../shared imports) for CLI deployment.
 * Usage: node scripts/bundle-appwrite-function.mjs secure-submission-api
 */
import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const name = process.argv[2];
if (!name) {
  console.error("Usage: node scripts/bundle-appwrite-function.mjs <function-folder-name>");
  process.exit(1);
}

const fnRoot = path.join(root, "appwrite", "functions", name);
const main = path.join(fnRoot, "src", "main.js");
const outDir = path.join(root, ".appwrite-deploy", name);

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

await esbuild.build({
  entryPoints: [main],
  bundle: true,
  platform: "node",
  target: "node20",
  format: "esm",
  outfile: path.join(outDir, "index.js"),
  banner: {
    js: 'import { createRequire } from "module"; const require = createRequire(import.meta.url);',
  },
  external: ["node:*", "node-appwrite", "node-appwrite/file"],
});

const pkg = JSON.parse(fs.readFileSync(path.join(fnRoot, "package.json"), "utf8"));
fs.writeFileSync(
  path.join(outDir, "package.json"),
  JSON.stringify(
    {
      name: pkg.name,
      version: pkg.version,
      type: "module",
      main: "index.js",
      dependencies: pkg.dependencies,
    },
    null,
    2,
  ),
);

execSync("npm install --omit=dev", { cwd: outDir, stdio: "inherit" });
console.log("Bundle ready:", outDir);