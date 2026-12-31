import { getAccount, getTeams } from "./client.js";
import { getAppwriteConfig } from "./config.js";

export async function adminLogin(email, password) {
  const account = getAccount();
  await account.createEmailPasswordSession(email, password);
  const user = await account.get();
  const { adminTeamId } = getAppwriteConfig();
  if (!adminTeamId) throw new Error("Administrator team is not configured.");
  const teams = getTeams();
  const memberships = await teams.listMemberships(adminTeamId);
  const isAdmin = memberships.memberships.some((m) => m.userId === user.$id);
  if (!isAdmin) {
    await account.deleteSession("current");
    throw new Error("Invalid credentials.");
  }
  return user;
}

export async function adminLogout() {
  const account = getAccount();
  try {
    await account.deleteSession("current");
  } catch {
    // no-op
  }
}

export async function getCurrentAdmin() {
  const account = getAccount();
  try {
    return await account.get();
  } catch {
    return null;
  }
}