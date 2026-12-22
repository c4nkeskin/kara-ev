// license-keys.txt icindeki anahtarlari Cloudflare KV'ye ekler (bos = kullanilmamis).
// KV'de zaten var olan anahtarlara dokunmaz; boylece kullanilmis anahtarlarin
// bilgisayar kilidi korunur. Sadece eksik anahtarlar eklenir.
// Kullanim: $env:CLOUDFLARE_API_TOKEN = "<token>"; node license-server/seed.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || "e2d74e4000a8418b1b1be977f8aef1b9";
const KV_NAMESPACE_ID = process.env.KARA_EV_KV_ID || "7dc18aed7dd14342ac00ae6c4b1e5a5e";
const TOKEN = process.env.CLOUDFLARE_API_TOKEN;

if (!TOKEN) {
  console.error("CLOUDFLARE_API_TOKEN ortam degiskeni gerekli.");
  process.exit(1);
}

const API = "https://api.cloudflare.com/client/v4";
const auth = { Authorization: `Bearer ${TOKEN}` };

const keysFile = path.join(HERE, "..", "license-keys.txt");
const keys = fs
  .readFileSync(keysFile, "utf8")
  .split(/\r?\n/)
  .map((line) => line.trim().toUpperCase())
  .filter((line) => /^KARA-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(line));

const unique = [...new Set(keys)];
console.log(`${unique.length} anahtar bulundu.`);

// KV'de var olan anahtarlari topla.
const existing = new Set();
let cursor = null;
do {
  const url = `${API}/accounts/${ACCOUNT_ID}/storage/kv/namespaces/${KV_NAMESPACE_ID}/keys?prefix=key:&limit=1000${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
  const res = await fetch(url, { headers: auth });
  const data = await res.json();
  if (!res.ok || data.success === false) {
    console.error("KV listeleme hatasi:", res.status, JSON.stringify(data.errors || data).slice(0, 400));
    process.exit(1);
  }
  for (const item of data.result) existing.add(item.name.replace(/^key:/, ""));
  cursor = data.result_info && data.result_info.cursor ? data.result_info.cursor : null;
} while (cursor);

const missing = unique.filter((key) => !existing.has(key));
console.log(`KV'de mevcut: ${existing.size}, eklenecek: ${missing.length}`);

const CHUNK = 500;
for (let i = 0; i < missing.length; i += CHUNK) {
  const batch = missing.slice(i, i + CHUNK).map((key) => ({ key: `key:${key}`, value: "-" }));
  const res = await fetch(
    `${API}/accounts/${ACCOUNT_ID}/storage/kv/namespaces/${KV_NAMESPACE_ID}/bulk`,
    {
      method: "PUT",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify(batch),
    },
  );
  const text = await res.text();
  if (!res.ok) {
    console.error(`hata (${i}):`, res.status, text.slice(0, 400));
    process.exit(1);
  }
  console.log(`eklendi: ${Math.min(i + CHUNK, missing.length)}/${missing.length}`);
}

console.log("bitti.");
