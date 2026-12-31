#!/usr/bin/env node
/**
 * Create or update one function environment variable (Appwrite CLI).
 * Usage: node scripts/appwrite-upsert-function-var.mjs <functionId> <KEY> <value>
 */
import { execFileSync, execSync } from "node:child_process";

const [functionId, key, value] = process.argv.slice(2);
if (!functionId || !key || value === undefined) {
  console.error("Usage: node scripts/appwrite-upsert-function-var.mjs <functionId> <KEY> <value>");
  process.exit(1);
}

const list = JSON.parse(
  execFileSync(
    "appwrite.cmd",
    ["functions", "list-variables", "--function-id", functionId, "-j"],
    { encoding: "utf8", shell: true },
  ),
);

const existing = list.variables?.find((v) => v.key === key);
if (existing) {
  execFileSync(
    "appwrite.cmd",
    [
      "functions",
      "update-variable",
      "--function-id",
      functionId,
      "--variable-id",
      existing.$id,
      "--key",
      key,
      "--value",
      String(value),
      "-f",
    ],
    { stdio: "inherit", shell: true },
  );
  console.log("Updated", key, "on", functionId);
} else {
  execSync(
    `appwrite functions create-variable --function-id ${functionId} --variable-id "unique()" --key ${key} --value ${JSON.stringify(String(value))} -f`,
    { stdio: "inherit", shell: true },
  );
  console.log("Created", key, "on", functionId);
}