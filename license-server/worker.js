// Kara Ev - lisans aktivasyon servisi (Cloudflare Worker + KV)
//
// POST /activate       { key, hwid }  -> "OK" | "USED" | "INVALID" | "BADREQ"
// POST /admin/status   { key }        -> JSON (x-admin-token gerekir)
// POST /admin/reset    { key }        -> "RESET" (x-admin-token gerekir)
// GET  /health                        -> "OK"
//
// Anahtar ilk kez /activate cagrisinda gelen hwid'ye kilitlenir.
// Ayni anahtar ayni hwid ile tekrar gelirse OK, baska hwid ile gelirse USED doner.

const KEY_RE = /^KARA[A-Z0-9]{12}$/;
const MAX_BODY = 2048;

function cors(res) {
  const h = new Headers(res.headers);
  h.set("Access-Control-Allow-Origin", "*");
  h.set("Access-Control-Allow-Headers", "content-type,x-admin-token");
  h.set("Access-Control-Allow-Methods", "POST,GET,OPTIONS");
  return new Response(res.body, { status: res.status, headers: h });
}

function text(body, status = 200) {
  return cors(new Response(body, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  }));
}

function json(obj, status = 200) {
  return cors(new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  }));
}

function normalizeKey(raw) {
  if (typeof raw !== "string") return "";
  const compact = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return compact;
}

function formatKey(compact) {
  if (!/^KARA[A-Z0-9]{12}$/.test(compact)) return "";
  const body = compact.slice(4);
  return `KARA-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
}

async function readBody(req) {
  const raw = await req.text();
  if (raw.length > MAX_BODY) return null;
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
}

async function activate(req, env) {
  const body = await readBody(req);
  if (!body) return text("BADREQ", 400);

  const key = formatKey(normalizeKey(body.key));
  const hwid = typeof body.hwid === "string" ? body.hwid.trim().slice(0, 128) : "";
  if (!key || !hwid) return text("BADREQ", 400);

  const storeKey = `key:${key}`;
  const current = await env.LICENSE.get(storeKey);
  if (current === null) return text("INVALID", 404);

  if (!current || current === "-") {
    await env.LICENSE.put(storeKey, JSON.stringify({ h: hwid, t: Date.now() }));
    return text("OK");
  }

  let record = null;
  try { record = JSON.parse(current); } catch { record = null; }
  if (!record || !record.h) {
    await env.LICENSE.put(storeKey, JSON.stringify({ h: hwid, t: Date.now() }));
    return text("OK");
  }

  return text(record.h === hwid ? "OK" : "USED", record.h === hwid ? 200 : 409);
}

function adminOk(req, env) {
  const token = req.headers.get("x-admin-token") || "";
  return Boolean(env.ADMIN_TOKEN) && token.length > 0 && token === env.ADMIN_TOKEN;
}

async function adminStatus(req, env) {
  const body = await readBody(req);
  const key = formatKey(normalizeKey(body?.key));
  if (!key) return json({ ok: false, error: "bad-key" }, 400);
  const current = await env.LICENSE.get(`key:${key}`);
  if (current === null) return json({ ok: false, error: "unknown" }, 404);
  let record = null;
  try { record = JSON.parse(current); } catch { record = null; }
  return json({
    ok: true,
    key,
    bound: Boolean(record && record.h),
    hwid: record && record.h ? record.h : null,
    activatedAt: record && record.t ? new Date(record.t).toISOString() : null,
  });
}

async function adminReset(req, env) {
  const body = await readBody(req);
  const key = formatKey(normalizeKey(body?.key));
  if (!key) return text("BADKEY", 400);
  const storeKey = `key:${key}`;
  const current = await env.LICENSE.get(storeKey);
  if (current === null) return text("UNKNOWN", 404);
  await env.LICENSE.put(storeKey, "-");
  return text("RESET");
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return cors(new Response(null, { status: 204 }));

    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      return text("OK");
    }

    if (req.method === "POST" && url.pathname === "/activate") {
      try {
        return await activate(req, env);
      } catch (err) {
        return text("ERROR", 500);
      }
    }

    if (req.method === "POST" && (url.pathname === "/admin/status" || url.pathname === "/admin/reset")) {
      if (!adminOk(req, env)) return text("FORBIDDEN", 403);
      if (url.pathname === "/admin/status") return adminStatus(req, env);
      return adminReset(req, env);
    }

    return text("NOTFOUND", 404);
  },
};
