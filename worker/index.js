import { createRemoteJWKSet, jwtVerify } from "jose";
function corsHeaders(req, env) {
  const origin = req.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim());
  const ok = allowed.includes(origin);
  return { "Access-Control-Allow-Origin": ok ? origin : allowed[0], "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Vary": "Origin" };
}
async function verifyUser(req, env) {
  const auth = req.headers.get("Authorization") || "";
  const token = auth.replace("Bearer ", "");
  if (!token) throw new Error("Missing token");
  const jwks = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
  const { payload } = await jwtVerify(token, jwks, { issuer: `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}`, audience: env.FIREBASE_PROJECT_ID });
  return payload;
}
const lastCall = new Map();
function rateLimit(uid) { const now = Date.now(); const last = lastCall.get(uid) || 0; if (now - last < 2000) return false; lastCall.set(uid, now); return true; }
const DYNAMIC = /^\/(en|sw|fr)?\/(call|chatrooms|marketplace|auctions|profile|users|reels|gaming\/[^\/]+)\/[^\/]+\/?$/;
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const path = url.pathname;
    const headers = corsHeaders(req, env);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (path === "/api/health") return Response.json({ ok: true, time: new Date().toISOString() }, { headers });
    if (path === "/api/estel" && req.method === "POST") {
      try {
        const user = await verifyUser(req, env);
        if (!rateLimit(user.sub)) return Response.json({ error: "Too fast, wait 2s" }, { status: 429, headers });
        const { prompt } = await req.json();
        if (!prompt || prompt.length > 4000) return Response.json({ error: "Invalid prompt" }, { status: 400, headers });
        if (!env.GEMINI_API_KEY) return Response.json({ error: "GEMINI_API_KEY not set" }, { status: 500, headers });
        const gem = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) });
        const data = await gem.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
        return Response.json({ text }, { headers });
      } catch { return Response.json({ error: "Unauthorized" }, { status: 401, headers }); }
    }
    if (path === "/api/push" && req.method === "POST") {
      try { await verifyUser(req, env); return Response.json({ ok: true, note: "Push stub - add FCM later" }, { headers }); }
      catch { return Response.json({ error: "Unauthorized" }, { status: 401, headers }); }
    }
    if (path === "/") return Response.redirect(`${url.origin}/en`, 302);
    if (DYNAMIC.test(path)) {
      const parts = path.split("/");
      const shell = parts[2] === "gaming" ? `/${parts[1]}/gaming/${parts[3]}/_` : `/${parts[1]}/${parts[2]}/_`;
      return env.ASSETS.fetch(new Request(new URL(shell, url.origin), req));
    }
    return env.ASSETS.fetch(req);
  },
};
