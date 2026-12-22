// Kara Ev lisans servisini Cloudflare'a dagitir.
// Kullanim (PowerShell):
//   $env:CLOUDFLARE_API_TOKEN = "<token>"
//   $env:KARA_EV_ADMIN_TOKEN  = "<admin-token>"
//   node license-server/deploy.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || "e2d74e4000a8418b1b1be977f8aef1b9";
const KV_NAMESPACE_ID = process.env.KARA_EV_KV_ID || "7dc18aed7dd14342ac00ae6c4b1e5a5e";
const SCRIPT_NAME = process.env.KARA_EV_SCRIPT || "kara-ev-license";
const TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const ADMIN_TOKEN = process.env.KARA_EV_ADMIN_TOKEN;

if (!TOKEN) {
  console.error("CLOUDFLARE_API_TOKEN ortam degiskeni gerekli.");
  process.exit(1);
}

const API = "https://api.cloudflare.com/client/v4";
const auth = { Authorization: `Bearer ${TOKEN}` };

async function call(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { ...auth, ...(body && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}) },
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = null; }
  if (!res.ok || (data && data.success === false)) {
    throw new Error(`${method} ${url} -> ${res.status} ${text.slice(0, 500)}`);
  }
  return data;
}

const source = fs.readFileSync(path.join(HERE, "worker.js"), "utf8");
const metadata = {
  main_module: "worker.js",
  compatibility_date: "2026-12-01",
  bindings: [{ type: "kv_namespace", name: "LICENSE", namespace_id: KV_NAMESPACE_ID }],
};

const form = new FormData();
form.set("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
form.set("worker.js", new Blob([source], { type: "application/javascript+module" }), "worker.js");

await call("PUT", `${API}/accounts/${ACCOUNT_ID}/workers/scripts/${SCRIPT_NAME}`, form);
console.log("worker yuklendi:", SCRIPT_NAME);

if (ADMIN_TOKEN) {
  await call("PUT", `${API}/accounts/${ACCOUNT_ID}/workers/scripts/${SCRIPT_NAME}/secrets`, {
    name: "ADMIN_TOKEN",
    text: ADMIN_TOKEN,
    type: "secret_text",
  });
  console.log("ADMIN_TOKEN sirri tanimlandi");
}

await call("POST", `${API}/accounts/${ACCOUNT_ID}/workers/scripts/${SCRIPT_NAME}/subdomain`, { enabled: true });
console.log("workers.dev adresi acildi");

const sub = await call("GET", `${API}/accounts/${ACCOUNT_ID}/workers/subdomain`);
console.log("servis adresi: https://" + SCRIPT_NAME + "." + sub.result.subdomain + ".workers.dev");
