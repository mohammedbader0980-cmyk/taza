// يستقبل إشعارات الدفع من Paddle (Webhook) ويضيف الألعاب لحساب اللاعب.
//
// السر المطلوب (Supabase → Edge Functions → Secrets):
//   PADDLE_WEBHOOK_SECRET        «Secret key» حق وجهة الإشعار في Paddle Sandbox (التجربة)
//   PADDLE_WEBHOOK_SECRET_LIVE   «Secret key» حق وجهة الإشعار في Paddle الحقيقي (Live)
// v90: الإشعار ينقبل بس إذا بيئته (تجربة/حقيقي) نفس البيئة المختارة في إعدادات اللعبة (cms/cfg → paddle.env)،
// عشان دفعة بطاقة تجربة ما تضيف ألعاب لما اللعبة على الدفع الحقيقي.
// SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY موجودين تلقائيًا في Supabase.
//
// في Paddle: Developer tools → Notifications → New destination
//   URL:    https://dvquegdnwtwatfvvbtlj.supabase.co/functions/v1/paddle-webhook
//   Events: transaction.completed
//
// النشر بدون فحص JWT (Paddle ما يرسل توكن Supabase): supabase functions deploy paddle-webhook --no-verify-jwt
//
// الأمان: نتأكد من توقيع Paddle (HMAC-SHA256 على "ts:body") ومن إن التوقيت ما عدى 5 دقايق،
// والباقة تنعرف من رقم السعر (price id) حسب إعدادات اللعبة (cms/cfg → paddle.prices)، مو من كلام المتصفح.
// paddle_grant ما تضيف نفس العملية مرتين.

const ITEMS = ["g1", "g2", "g5", "g10", "night"];
const enc = new TextEncoder();

function hex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEq(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function verifySig(header: string | null, body: string, secret: string, nowSec: number): Promise<boolean> {
  if (!header || !secret) return false;
  const parts: Record<string, string[]> = {};
  for (const kv of header.split(";")) {
    const i = kv.indexOf("=");
    if (i < 1) continue;
    const k = kv.slice(0, i).trim(), v = kv.slice(i + 1).trim();
    (parts[k] = parts[k] || []).push(v);
  }
  const ts = parts.ts && parts.ts[0];
  const h1s = parts.h1 || [];
  if (!ts || !/^\d{9,11}$/.test(ts) || !h1s.length) return false;
  if (Math.abs(nowSec - Number(ts)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = hex(await crypto.subtle.sign("HMAC", key, enc.encode(ts + ":" + body)));
  return h1s.some((h) => safeEq(h.toLowerCase(), mac));
}

type Env = { secret: string; secretLive?: string; url: string; service: string };
type Fetch = (u: string, o?: RequestInit) => Promise<Response>;

async function paddleCfg(env: Env, f: Fetch): Promise<{ map: Record<string, string>; env: string }> {
  const r = await f(env.url + "/rest/v1/docs?select=data&path=eq.cms%2Fcfg", {
    headers: { apikey: env.service, Authorization: "Bearer " + env.service },
  });
  if (!r.ok) return { map: {}, env: "" };
  const rows = await r.json();
  const pd = rows && rows[0] && rows[0].data && rows[0].data.paddle;
  const p = pd && pd.prices;
  const out: Record<string, string> = {};
  if (p && typeof p === "object") for (const k of ITEMS) if (typeof p[k] === "string" && p[k]) out[p[k]] = k;
  return { map: out, env: pd && pd.env === "production" ? "production" : "sandbox" };
}

// دفعة وصلت بس ما قدرنا نضيف لها ألعاب (سعر مو معروف أو بدون حساب): نسجّلها «طلب جديد» في مركز التحكم عشان ما تضيع
async function flag(env: Env, f: Fetch, txId: string, note: string): Promise<void> {
  try {
    await f(env.url + "/rest/v1/orders", {
      method: "POST",
      headers: { apikey: env.service, Authorization: "Bearer " + env.service, "content-type": "application/json", Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify({ ref: ("PX" + txId.replace(/[^A-Za-z0-9]/g, "").slice(-14)).slice(0, 20), kind: "buy", item: "paddle", status: "new", note: note.slice(0, 300) }),
    });
  } catch { /* the 200 below still stops Paddle from retrying forever; the event stays in Paddle's log */ }
}

export async function handle(req: Request, env: Env, f: Fetch = fetch, nowSec = Math.floor(Date.now() / 1000)): Promise<Response> {
  const j = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
  if (req.method !== "POST") return j({ error: "method" }, 405);
  const body = await req.text();
  if (body.length > 200000) return j({ error: "too_big" }, 413);
  const sigH = req.headers.get("paddle-signature");
  const isLive = !!env.secretLive && (await verifySig(sigH, body, env.secretLive, nowSec));
  const isTest = !isLive && (await verifySig(sigH, body, env.secret, nowSec));
  if (!isLive && !isTest) return j({ error: "bad_signature" }, 401);
  let ev: any;
  try { ev = JSON.parse(body); } catch { return j({ error: "bad_json" }, 400); }
  if (ev.event_type !== "transaction.completed") return j({ ok: true, ignored: ev.event_type });
  const t = ev.data || {};
  if (t.status && t.status !== "completed" && t.status !== "paid") return j({ ok: true, ignored: t.status });
  const uid = t.custom_data && typeof t.custom_data.user_id === "string" ? t.custom_data.user_id : "";
  const total = t.details && t.details.totals ? String(t.details.totals.grand_total ?? t.details.totals.total ?? "") : "";
  const cur = String(t.currency_code || "");
  if (!/^[0-9a-f-]{36}$/i.test(uid)) {
    await flag(env, f, String(t.id || ""), "دفع بالبطاقة بدون حساب لاعب، راجعه في Paddle وأرسل له كود: " + String(t.id || "") + " · " + total + " " + cur);
    return j({ ok: true, ignored: "no_user" });
  }
  const pc = await paddleCfg(env, f), map = pc.map;
  if ((isLive ? "production" : "sandbox") !== pc.env) {
    if (isLive) await flag(env, f, String(t.id || ""), "دفعة حقيقية وصلت واللعبة على وضع التجربة، أضف الألعاب يدويًا: " + String(t.id || "") + " · " + total + " " + cur);
    return j({ ok: true, ignored: "env_mismatch" });
  }
  const results: string[] = [];
  const items = Array.isArray(t.items) ? t.items : [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i], pid = (it.price && it.price.id) || it.price_id || "";
    const item = map[pid];
    if (!item) {
      results.push("unknown_price");
      await flag(env, f, String(t.id) + (i ? ":" + i : ""), "دفع بالبطاقة بسعر مو مربوط بباقة (" + String(pid).slice(0, 40) + ")، أضف الألعاب يدويًا: " + String(t.id) + " · " + total + " " + cur);
      continue;
    }
    const r = await f(env.url + "/rest/v1/rpc/paddle_grant", {
      method: "POST",
      headers: { apikey: env.service, Authorization: "Bearer " + env.service, "content-type": "application/json" },
      body: JSON.stringify({ p_tx: String(t.id) + (i ? ":" + i : ""), p_user: uid, p_item: item, p_qty: Number(it.quantity) || 1, p_total: total, p_cur: cur }),
    });
    if (!r.ok) return j({ error: "grant_failed" }, 500); // Paddle يعيد المحاولة
    results.push(await r.json());
  }
  return j({ ok: true, results });
}

// @ts-ignore: Deno موجود بس في Supabase
if (typeof Deno !== "undefined") {
  // @ts-ignore
  Deno.serve((req: Request) => handle(req, {
    // @ts-ignore
    secret: Deno.env.get("PADDLE_WEBHOOK_SECRET") || "",
    // @ts-ignore
    secretLive: Deno.env.get("PADDLE_WEBHOOK_SECRET_LIVE") || "",
    // @ts-ignore
    url: Deno.env.get("SUPABASE_URL") || "",
    // @ts-ignore
    service: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "",
  }));
}
