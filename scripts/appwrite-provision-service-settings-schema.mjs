#!/usr/bin/env node
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const DEFAULTS = {
  endpoint: "https://sgp.cloud.appwrite.io/v1",
  projectId: "6b2fd0e30010f4cbc199",
  databaseId: "6b30c5b7001876650bd1",
  collectionId: "6b30c6f200svcset01",
  adminTeamId: "6b30d1a0001gcsadmin01",
};

function loadConfig() {
  const cfgPath = path.join(root, "appwrite.config.json");
  const cfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, "utf8")) : {};
  return {
    endpoint: cfg.endpoint || DEFAULTS.endpoint,
    projectId: cfg.projectId || DEFAULTS.projectId,
    databaseId: process.env.APPWRITE_DATABASE_ID || DEFAULTS.databaseId,
    collectionId: process.env.APPWRITE_SERVICE_SETTINGS_COLLECTION_ID || DEFAULTS.collectionId,
    adminTeamId: process.env.APPWRITE_ADMIN_TEAM_ID || DEFAULTS.adminTeamId,
  };
}

function run(cmd) {
  execSync(cmd, { stdio: "inherit", cwd: root, shell: true });
}

function runJson(cmd) {
  return JSON.parse(execSync(cmd, { cwd: root, shell: true, encoding: "utf8" }));
}

const ATTRIBUTES = [
  { kind: "string", key: "serviceSlug", args: ["--size", "64"] },
  { kind: "string", key: "label", args: ["--size", "200"] },
  { kind: "integer", key: "amountInr", args: [] },
  { kind: "boolean", key: "enabled", args: [] },
  { kind: "datetime", key: "updatedAt", args: [] },
];

async function main() {
  const cfg = loadConfig();
  const cli = `appwrite client --endpoint ${cfg.endpoint} --project-id ${cfg.projectId}`;
  console.log("Service settings collection:", cfg.collectionId);
  console.log(`APPWRITE_SERVICE_SETTINGS_COLLECTION_ID=${cfg.collectionId}`);

  run(cli);
  try {
    runJson(
      `appwrite databases get-collection --database-id ${cfg.databaseId} --collection-id ${cfg.collectionId} -j`,
    );
  } catch {
    const team = cfg.adminTeamId;
    run(
      `${cli} && appwrite databases create-collection --database-id ${cfg.databaseId} --collection-id ${cfg.collectionId} --name "service-settings" --document-security --permissions "read(\\"team:${team}\\")" --permissions "update(\\"team:${team}\\")" --permissions "delete(\\"team:${team}\\")" -f`,
    );
  }

  const existing = runJson(
    `appwrite databases list-attributes --database-id ${cfg.databaseId} --collection-id ${cfg.collectionId} -j`,
  );
  const have = new Set(existing.attributes.map((a) => a.key));
  for (const def of ATTRIBUTES) {
    if (have.has(def.key)) continue;
    const cmd = `appwrite databases create-${def.kind}-attribute --database-id ${cfg.databaseId} --collection-id ${cfg.collectionId} --key ${def.key} --required=false -f ${def.args.join(" ")}`;
    console.log(">", cmd);
    run(cmd);
  }
  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});