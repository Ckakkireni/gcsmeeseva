import { Account, Client, Databases, Functions, Storage, Teams } from "appwrite";
import { getAppwriteConfig } from "./config.js";

let sharedClient;

export function getAppwriteClient() {
  const cfg = getAppwriteConfig();
  if (!cfg.endpoint || !cfg.projectId) {
    throw new Error("Appwrite endpoint and project are not configured.");
  }
  if (!sharedClient) {
    sharedClient = new Client().setEndpoint(cfg.endpoint).setProject(cfg.projectId);
  }
  return sharedClient;
}

export function getAccount() {
  return new Account(getAppwriteClient());
}

export function getStorage() {
  return new Storage(getAppwriteClient());
}

export function getDatabases() {
  return new Databases(getAppwriteClient());
}

export function getFunctions() {
  return new Functions(getAppwriteClient());
}

export function getTeams() {
  return new Teams(getAppwriteClient());
}

/** Fetch a Storage (or other GET) URL with the logged-in admin session headers. */
export async function fetchWithAppwriteSession(urlString, method = "GET") {
  const client = getAppwriteClient();
  const url = new URL(urlString);
  const { uri, options } = client.prepareRequest(method, url);
  return fetch(uri, options);
}