const encoder = new TextEncoder();
const MANIFEST_KEY = "nest/index.json";
const TOKEN_LIFETIME_MS = 15 * 60 * 1000;

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders(origin, { "Content-Type": "application/json", "Cache-Control": "no-store" }),
  });
}

function corsHeaders(origin, extra = {}) {
  return new Headers({
    "Access-Control-Allow-Origin": origin || "null",
    "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Range",
    "Access-Control-Expose-Headers": "Accept-Ranges, Content-Length, Content-Range, ETag",
    "Vary": "Origin",
    ...extra,
  });
}

function originAllowed(request, env) {
  const origin = request.headers.get("Origin");
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((item) => item.trim()).filter(Boolean);
  return { origin, allowed: !origin || allowed.includes(origin) };
}

function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeBase64url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  return Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
}

async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function makeToken(secret, expiresAt) {
  const payload = base64url(encoder.encode(JSON.stringify({ exp: expiresAt })));
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(payload));
  return `${payload}.${base64url(new Uint8Array(signature))}`;
}

async function validToken(secret, token) {
  if (!secret || !token || token.length > 512) return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return false;
  try {
    const valid = await crypto.subtle.verify("HMAC", await hmacKey(secret), decodeBase64url(signature), encoder.encode(payload));
    if (!valid) return false;
    const claims = JSON.parse(new TextDecoder().decode(decodeBase64url(payload)));
    return Number.isFinite(claims.exp) && Date.now() < claims.exp;
  } catch {
    return false;
  }
}

function normalizeAnswer(value) {
  return String(value ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase().replace(/\s+/g, "");
}

async function loadManifest(env) {
  const object = await env.PRIVATE_ALBUM.get(MANIFEST_KEY);
  if (!object) return null;
  return object.json();
}

async function unlock(request, env, origin) {
  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid_request" }, 400, origin); }
  if (!env.ALBUM_PASSPHRASE || normalizeAnswer(body.answer) !== normalizeAnswer(env.ALBUM_PASSPHRASE)) {
    return json({ error: "wrong_passphrase" }, 401, origin);
  }
  if (!env.TOKEN_SECRET) return json({ error: "worker_not_configured" }, 503, origin);

  let manifest;
  try { manifest = await loadManifest(env); } catch { return json({ error: "album_unavailable" }, 503, origin); }
  if (!manifest || !Array.isArray(manifest.memories)) return json({ error: "album_not_ready" }, 503, origin);

  const expiresAt = Date.now() + TOKEN_LIFETIME_MS;
  const token = await makeToken(env.TOKEN_SECRET, expiresAt);
  const workerOrigin = new URL(request.url).origin;
  const memories = manifest.memories.map((memory) => ({
    id: memory.id,
    title: memory.title,
    place: memory.place,
    date: memory.date,
    story: memory.story,
    category: memory.category || "album",
    media: (memory.media || []).filter((item) => item.id && item.key && ["image", "video"].includes(item.type)).map((item) => ({
      type: item.type,
      caption: item.caption || "",
      url: `${workerOrigin}/api/media/${encodeURIComponent(item.id)}?token=${encodeURIComponent(token)}`,
    })),
  }));
  return json({ memories, expiresAt }, 200, origin);
}

async function serveMedia(request, env, origin, mediaId) {
  const token = new URL(request.url).searchParams.get("token");
  if (!(await validToken(env.TOKEN_SECRET, token))) return json({ error: "expired_or_invalid_token" }, 401, origin);

  let manifest;
  try { manifest = await loadManifest(env); } catch { return json({ error: "album_unavailable" }, 503, origin); }
  const item = manifest?.memories?.flatMap((memory) => memory.media || []).find((media) => media.id === mediaId);
  if (!item?.key || !["image", "video"].includes(item.type)) return json({ error: "not_found" }, 404, origin);

  const rangeHeader = request.headers.get("Range");
  const object = request.method === "HEAD"
    ? await env.PRIVATE_ALBUM.head(item.key)
    : await env.PRIVATE_ALBUM.get(item.key, rangeHeader ? { range: new Headers({ Range: rangeHeader }) } : {});
  if (!object) return json({ error: "not_found" }, 404, origin);

  const headers = corsHeaders(origin, {
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "Content-Type": item.contentType || object.httpMetadata?.contentType || (item.type === "video" ? "video/mp4" : "application/octet-stream"),
    "Content-Length": String(object.range?.length ?? object.size),
    "ETag": object.httpEtag || object.etag,
    "X-Content-Type-Options": "nosniff",
  });
  if (object.range) {
    const start = object.range.offset ?? 0;
    const length = object.range.length ?? object.size;
    headers.set("Content-Range", `bytes ${start}-${start + length - 1}/${object.size}`);
  }
  const status = object.range ? 206 : 200;
  return new Response(request.method === "HEAD" ? null : object.body, { status, headers });
}

export default {
  async fetch(request, env) {
    const { origin, allowed } = originAllowed(request, env);
    if (!allowed) return new Response("Origin not allowed", { status: 403 });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(origin) });

    const url = new URL(request.url);
    if (url.pathname === "/api/unlock" && request.method === "POST") return unlock(request, env, origin);
    const mediaMatch = /^\/api\/media\/([a-zA-Z0-9_-]+)$/.exec(url.pathname);
    if (mediaMatch && ["GET", "HEAD"].includes(request.method)) return serveMedia(request, env, origin, mediaMatch[1]);
    return json({ error: "not_found" }, 404, origin);
  },
};
