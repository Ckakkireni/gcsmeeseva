import { ExecutionMethod } from "appwrite";
import { getFunctions } from "./client.js";
import { getAppwriteConfig } from "./config.js";

export async function executeSubmissionFunction(payload, { requiresSession = false } = {}) {
  const { submissionFunctionId } = getAppwriteConfig();
  if (!submissionFunctionId) {
    throw new Error("Submission function is not configured.");
  }
  const functions = getFunctions();
  let execution = await functions.createExecution(
    submissionFunctionId,
    JSON.stringify(payload),
    false,
    "/",
    ExecutionMethod.POST,
    { "Content-Type": "application/json" },
  );
  for (let i = 0; i < 120 && execution.status !== "completed" && execution.status !== "failed"; i += 1) {
    await new Promise((r) => setTimeout(r, 500));
    execution = await functions.getExecution(submissionFunctionId, execution.$id);
  }
  if (execution.status === "failed") {
    let detail = "";
    try {
      const parsed = JSON.parse(execution.responseBody || "{}");
      detail = parsed.error ? `: ${parsed.error}` : "";
    } catch {
      /* ignore */
    }
    throw new Error(`Secure submission request failed${detail}`);
  }
  let body = {};
  try {
    body = JSON.parse(execution.responseBody || "{}");
  } catch {
    body = {};
  }
  if (execution.responseStatusCode >= 400) {
    throw new Error(body.error || "Secure submission request was rejected.");
  }
  if (requiresSession && !execution.responseBody) {
    throw new Error("Unauthorized");
  }
  return body;
}