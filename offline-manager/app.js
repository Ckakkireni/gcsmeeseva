import * as openpgp from "openpgp";
import { detectAndDecryptSubmission } from "../shared/decryptPipeline.js";
import { buildFieldRows, formatBytes } from "./receiptFormat.js";

const state = { objectUrls: [], lastDecrypt: null };

function byId(id) {
  return document.getElementById(id);
}

function clearObjectUrls() {
  for (const url of state.objectUrls) URL.revokeObjectURL(url);
  state.objectUrls = [];
}

function setView(mode) {
  const unlock = byId("unlockPanel");
  const receipt = byId("receiptPanel");
  const compact = byId("compactBar");
  if (!unlock || !receipt) return;
  const showReceipt = mode === "receipt";
  unlock.hidden = showReceipt;
  receipt.hidden = !showReceipt;
  if (compact) compact.hidden = !showReceipt;
}

async function readFileAsUint8(file) {
  const buf = await file.arrayBuffer();
  return new Uint8Array(buf);
}

async function readFileAsText(file) {
  return file.text();
}

/** Normalize paste/file content so OpenPGP armor parses reliably. */
function normalizeArmoredPrivateKey(text) {
  const trimmed = String(text || "").trim().replace(/\r\n/g, "\n");
  if (trimmed.includes("BEGIN PGP PUBLIC KEY BLOCK")) {
    throw new Error(
      "This is a PUBLIC key (website file). Decryption needs the PRIVATE key — export with: npm run export-poc-private-key (dev POC) or your offline secret key file.",
    );
  }
  if (!trimmed.includes("BEGIN PGP PRIVATE KEY BLOCK")) {
    throw new Error("Private key must be armored text starting with -----BEGIN PGP PRIVATE KEY BLOCK-----");
  }
  return trimmed;
}

async function privateKeyFingerprint(armoredPrivateKey, passphrase) {
  const privateKey = await openpgp.decryptKey({
    privateKey: await openpgp.readPrivateKey({ armoredKey: armoredPrivateKey }),
    passphrase,
  });
  return privateKey.getFingerprint().toUpperCase();
}

function formatFingerprintShort(fp) {
  if (!fp || fp.length < 12) return fp || "";
  return `${fp.slice(0, 8)}…${fp.slice(-4)}`;
}

function renderFieldTable(table, fields) {
  table.innerHTML = "";
  const thead = document.createElement("thead");
  thead.innerHTML = "<tr><th>Field</th><th>Value</th></tr>";
  table.appendChild(thead);
  const tbody = document.createElement("tbody");
  const rows = buildFieldRows(fields);
  if (!rows.length) {
    const tr = document.createElement("tr");
    tr.innerHTML = '<td colspan="2" class="muted">No form fields in package</td>';
    tbody.appendChild(tr);
  } else {
    for (const row of rows) {
      const tr = document.createElement("tr");
      const tdL = document.createElement("td");
      tdL.textContent = row.label;
      const tdV = document.createElement("td");
      tdV.textContent = row.value;
      tdV.title = row.raw !== row.value ? row.raw : "";
      tr.appendChild(tdL);
      tr.appendChild(tdV);
      tbody.appendChild(tr);
    }
  }
  table.appendChild(tbody);
}

function renderDocuments(container, documents) {
  container.innerHTML = "";
  if (!documents?.length) {
    container.innerHTML = '<p class="muted">No attachments</p>';
    return;
  }
  for (const doc of documents) {
    const card = document.createElement("div");
    card.className = "doc-card";
    const url = URL.createObjectURL(new Blob([doc.data], { type: "application/octet-stream" }));
    state.objectUrls.push(url);
    const label = document.createElement("span");
    label.textContent = `${doc.originalName || doc.docKey} · ${formatBytes(doc.size)}`;
    const save = document.createElement("a");
    save.className = "btn btn-primary btn-sm";
    save.href = url;
    save.download = doc.originalName || `${doc.docKey}.bin`;
    save.textContent = "Save";
    card.appendChild(label);
    card.appendChild(save);
    container.appendChild(card);
  }
}

function updateCompactBar(payloadName, keyLabel) {
  const summary = byId("compactSummary");
  if (summary) {
    summary.textContent = `${payloadName} + ${keyLabel} · Unlocked`;
  }
}

function renderReceipt(recovered, meta) {
  const { manifest, fields, documents } = recovered;
  const banner = byId("receiptBanner");
  const ref = manifest.referenceId ?? "—";
  const service = manifest.serviceName ?? "Submission";
  const fpLine = meta.fingerprint ? ` · Key ${formatFingerprintShort(meta.fingerprint)}` : "";
  if (banner) {
    banner.innerHTML = `<strong>Submission unlocked</strong><br />Ref ${ref} · ${service}${fpLine}`;
  }
  renderFieldTable(byId("fieldsTable"), fields);
  renderDocuments(byId("documents"), documents);
  const technical = byId("technicalJson");
  if (technical) {
    technical.textContent = JSON.stringify({ manifest, fields }, null, 2);
  }
  updateCompactBar(meta.payloadName, meta.keyLabel);
}

async function onDecrypt() {
  const status = byId("status");
  status.textContent = "";
  status.className = "";
  clearObjectUrls();

  const file = byId("payload").files?.[0];
  const keyFile = byId("privateKeyFile").files?.[0];
  let armoredPrivateKey = byId("privateKey").value;
  const passphrase = byId("passphrase").value;

  if (!file || !passphrase) {
    status.textContent = "Select the encrypted submission, passphrase, and a private key (file or paste).";
    status.className = "err";
    return;
  }

  try {
    if (keyFile) {
      armoredPrivateKey = await readFileAsText(keyFile);
    }
    armoredPrivateKey = normalizeArmoredPrivateKey(armoredPrivateKey);
    if (!armoredPrivateKey) {
      status.textContent = "Load a private key file or paste armored private key text.";
      status.className = "err";
      return;
    }

    status.textContent = "Decrypting and verifying hashes…";
    status.className = "muted";

    const data = await readFileAsUint8(file);
    const recovered = await detectAndDecryptSubmission(data, file.name, {
      armoredPrivateKey,
      passphrase,
    });
    const fingerprint = await privateKeyFingerprint(armoredPrivateKey, passphrase);

    const keyLabel = keyFile ? keyFile.name : "pasted key";
    state.lastDecrypt = {
      recovered,
      meta: { payloadName: file.name, keyLabel, fingerprint },
    };
    renderReceipt(recovered, state.lastDecrypt.meta);
    setView("receipt");
    status.textContent = "";
    status.className = "";
  } catch (err) {
    status.textContent = err instanceof Error ? err.message : "Decryption failed.";
    status.className = "err";
    setView("unlock");
  }
}

function wipeSession() {
  byId("payload").value = "";
  byId("privateKeyFile").value = "";
  byId("privateKey").value = "";
  byId("passphrase").value = "";
  byId("documents").innerHTML = "";
  const technical = byId("technicalJson");
  if (technical) technical.textContent = "";
  clearObjectUrls();
  state.lastDecrypt = null;
  setView("unlock");
  const status = byId("status");
  status.textContent = "Session cleared from this page.";
  status.className = "muted";
}

function showUnlockEditor() {
  setView("unlock");
  const status = byId("status");
  status.textContent = "Change files or passphrase, then unlock again.";
  status.className = "muted";
}

document.getElementById("decryptBtn")?.addEventListener("click", () => {
  onDecrypt().catch(() => {});
});
document.getElementById("wipeBtn")?.addEventListener("click", wipeSession);
document.getElementById("editUnlockBtn")?.addEventListener("click", (ev) => {
  ev.preventDefault();
  showUnlockEditor();
});

setView("unlock");