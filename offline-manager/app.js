import { detectAndDecryptSubmission } from "../shared/decryptPipeline.js";

const state = { objectUrls: [] };

function byId(id) {
  return document.getElementById(id);
}

function clearObjectUrls() {
  for (const url of state.objectUrls) URL.revokeObjectURL(url);
  state.objectUrls = [];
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

function renderDocuments(container, documents) {
  container.innerHTML = "";
  const list = document.createElement("ul");
  list.className = "doc-list";
  for (const doc of documents) {
    const li = document.createElement("li");
    const url = URL.createObjectURL(new Blob([doc.data], { type: "application/octet-stream" }));
    state.objectUrls.push(url);
    const link = document.createElement("a");
    link.href = url;
    link.download = doc.originalName || `${doc.docKey}.bin`;
    link.textContent = `${doc.originalName} (${doc.size} bytes, SHA-256 ${doc.sha256.slice(0, 16)}…)`;
    li.appendChild(link);
    list.appendChild(li);
  }
  container.appendChild(list);
}

async function onDecrypt() {
  const status = byId("status");
  const output = byId("output");
  const fieldsPre = byId("fieldsJson");
  const docsBox = byId("documents");
  status.textContent = "";
  output.hidden = true;
  fieldsPre.hidden = true;
  docsBox.innerHTML = "";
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

    const data = await readFileAsUint8(file);
    const recovered = await detectAndDecryptSubmission(data, file.name, {
      armoredPrivateKey,
      passphrase,
    });
    fieldsPre.textContent = JSON.stringify(recovered.fields, null, 2);
    fieldsPre.hidden = false;
    renderDocuments(docsBox, recovered.documents);
    output.textContent = JSON.stringify(recovered.manifest, null, 2);
    output.hidden = false;
    status.textContent = `Decrypted — ref ${recovered.manifest.referenceId}, ${recovered.documents.length} document(s), hashes verified.`;
    status.className = "ok";
  } catch (err) {
    status.textContent = err instanceof Error ? err.message : "Decryption failed.";
    status.className = "err";
  }
}

function wipeSession() {
  byId("payload").value = "";
  byId("privateKeyFile").value = "";
  byId("privateKey").value = "";
  byId("passphrase").value = "";
  byId("fieldsJson").textContent = "";
  byId("output").textContent = "";
  byId("documents").innerHTML = "";
  clearObjectUrls();
  byId("status").textContent = "Session cleared from this page.";
}

document.getElementById("decryptBtn")?.addEventListener("click", () => {
  onDecrypt().catch(() => {});
});
document.getElementById("wipeBtn")?.addEventListener("click", wipeSession);