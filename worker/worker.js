// Istizkor — AI proxy (Cloudflare Worker → Google Gemini API)
//
// Secrets (Worker → Settings → Variables and Secrets):
//   GEMINI_KEY   — Google AI Studio API key (required)
//   ACCESS_CODE  — any password you choose; the app sends it with every request (required)
// Optional variables:
//   ALLOWED_ORIGIN — e.g. https://huzayfahjr.github.io  (default: that origin + localhost)
//   MODELS_COMPLEX — comma-separated model list for image reading
//   MODELS_SIMPLE  — comma-separated model list for examples / translations
//
// The API key never leaves the Worker. Requests without the right access code are refused.

const DEF_COMPLEX = ['gemini-flash-latest', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite'];
const DEF_SIMPLE = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-flash-latest', 'gemini-3.6-flash'];
const API = 'https://generativelanguage.googleapis.com/v1beta/models/';
const MAX_BODY = 12 * 1024 * 1024; // 12 MB (a few phone photos as base64)
const MAX_IMAGES = 6;

function origins(env) {
  const o = (env.ALLOWED_ORIGIN || 'https://huzayfahjr.github.io').split(',').map(s => s.trim()).filter(Boolean);
  return o;
}
function corsFor(req, env) {
  const origin = req.headers.get('Origin') || '';
  const ok = origins(env).includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : origins(env)[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Access-Code',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}
function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors } });
}
function err(code, message, status, cors) { return json({ error: { code, message } }, status, cors); }

// constant-time string compare
function same(a, b) {
  a = String(a || ''); b = String(b || '');
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}

function list(v, def) { return v ? String(v).split(',').map(s => s.trim()).filter(Boolean) : def; }

export default {
  async fetch(req, env) {
    const cors = corsFor(req, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);

    if (req.method === 'GET' && url.pathname === '/') {
      return json({ ok: true, name: 'istizkor-ai', configured: !!(env.GEMINI_KEY && env.ACCESS_CODE) }, 200, cors);
    }
    if (req.method !== 'POST' || url.pathname !== '/ai') return err('not_found', 'Not found', 404, cors);
    if (!env.GEMINI_KEY || !env.ACCESS_CODE) return err('not_configured', "Worker sozlanmagan: GEMINI_KEY va ACCESS_CODE kerak", 500, cors);
    if (!same(req.headers.get('X-Access-Code'), env.ACCESS_CODE)) return err('bad_code', "Kirish kodi noto'g'ri", 401, cors);

    const len = +req.headers.get('Content-Length') || 0;
    if (len > MAX_BODY) return err('too_large', 'Rasm juda katta', 413, cors);
    let body;
    try { const t = await req.text(); if (t.length > MAX_BODY) return err('too_large', 'Rasm juda katta', 413, cors); body = JSON.parse(t); }
    catch { return err('bad_request', "So'rovni o'qib bo'lmadi", 400, cors); }

    const prompt = typeof body.prompt === 'string' ? body.prompt : '';
    const images = Array.isArray(body.images) ? body.images.slice(0, MAX_IMAGES) : [];
    if (!prompt) return err('bad_request', "Matn bo'sh", 400, cors);

    const parts = [];
    for (const im of images) {
      if (!im || typeof im.data !== 'string' || !/^image\/(jpeg|png|webp|heic|heif)$/.test(im.mime || '')) return err('bad_request', "Rasm formati noto'g'ri", 400, cors);
      parts.push({ inline_data: { mime_type: im.mime, data: im.data } });
    }
    parts.push({ text: prompt });

    const generationConfig = { maxOutputTokens: Math.min(Math.max(+body.maxTokens || 8192, 256), 16384) };
    if (body.json) generationConfig.responseMimeType = 'application/json';
    const payload = JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig });

    const models = body.tier === 'complex' ? list(env.MODELS_COMPLEX, DEF_COMPLEX) : list(env.MODELS_SIMPLE, DEF_SIMPLE);
    const stream = !!body.stream;
    let last = null;
    for (const m of models) {
      const target = API + encodeURIComponent(m) + (stream ? ':streamGenerateContent?alt=sse' : ':generateContent');
      let r;
      try {
        r = await fetch(target, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY }, body: payload });
      } catch (e) { last = { status: 502, message: "Gemini bilan aloqa yo'q" }; continue; }

      if (r.ok) {
        if (stream) {
          return new Response(r.body, { status: 200, headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Model': m, ...cors } });
        }
        const data = await r.json();
        const c = (data.candidates || [])[0] || {};
        const text = ((c.content && c.content.parts) || []).filter(p => !p.thought).map(p => p.text || '').join('');
        if (!text && data.promptFeedback && data.promptFeedback.blockReason) return err('blocked', "So'rov rad etildi", 422, cors);
        return json({ text, truncated: c.finishReason === 'MAX_TOKENS', model: m }, 200, cors);
      }
      let msg = ''; try { const e = await r.json(); msg = (e.error && e.error.message) || ''; } catch {}
      last = { status: r.status, message: msg };
      // try the next model only when this one is missing, out of quota or overloaded
      if (![404, 429, 500, 503].includes(r.status) && !(r.status === 400 && /model|not supported|not found/i.test(msg))) break;
    }
    const s = last ? last.status : 502;
    if (s === 429) return err('rate_limited', "Bugungi bepul limit tugadi yoki so'rovlar ko'p — keyinroq urinib ko'ring", 429, cors);
    if (s === 400 || s === 403) return err('gemini_error', 'Gemini xatosi: ' + ((last && last.message) || s), s, cors);
    return err('gemini_error', 'Gemini javob bermadi' + (last && last.message ? ': ' + last.message : ''), 502, cors);
  },
};
