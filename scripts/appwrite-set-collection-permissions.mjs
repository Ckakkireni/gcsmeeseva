import { execFileSync } from "node:child_process";

const teamId = "6b30d1a0001gcsadmin01";
// CLI may require escaped inner quotes on Windows (see Appwrite CLI threads).
const perms = [
  `read(\\"team:${teamId}\\")`,
  `update(\\"team:${teamId}\\")`,
  `delete(\\"team:${teamId}\\")`,
];

const args = [
  "databases",
  "update-collection",
  "--database-id",
  "6b30c5b7001876650bd1",
  "--collection-id",
  "6b30c5ee0008615b6805",
  ...perms.flatMap((p) => ["--permissions", p]),
  "-f",
  "-j",
];

const out = execFileSync("appwrite.cmd", args, {
  encoding: "utf8",
  shell: true,
});
console.log(out);