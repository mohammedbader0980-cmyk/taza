// يلغي ربط «تسجيل الدخول بـ Apple» قبل حذف الحساب (شرط Apple 5.1.1(v)).
// التطبيق يناديه من زر «احذف حسابي» قبل delete_my_account.
//
// الأسرار المطلوبة (Supabase → Edge Functions → Secrets):
//   APPLE_TEAM_ID      رقم الفريق (10 حروف) من developer.apple.com
//   APPLE_KEY_ID       رقم المفتاح (Sign in with Apple key)
//   APPLE_PRIVATE_KEY  محتوى ملف .p8 كامل
//   APPLE_CLIENT_ID    نفس Services ID المستخدم في Supabase Auth لـ Apple (مثل com.qatchgame.app.signin)
//
// النشر: supabase functions deploy apple-revoke

import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function b64url(data: ArrayBuffer | Uint8Array | string): string {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function clientSecret(): Promise<string> {
  const team = Deno.env.get("APPLE_TEAM_ID")!, kid = Deno.env.get("APPLE_KEY_ID")!;
  const sub = Deno.env.get("APPLE_CLIENT_ID")!, pem = Deno.env.get("APPLE_PRIVATE_KEY")!;
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "")), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "ES256", kid }));
  const body = b64url(JSON.stringify({ iss: team, iat: now, exp: now + 300, aud: "https://appleid.apple.com", sub }));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(head + "." + body));
  return head + "." + body + "." + b64url(sig);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const json = (o: unknown, status = 200) =>
    new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });
  try {
    // لازم يكون المستخدم داخل بحسابه
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return json({ ok: false, why: "auth" }, 401);
    if (!Deno.env.get("APPLE_PRIVATE_KEY")) return json({ ok: false, why: "not_configured" });
    const { token, hint } = await req.json();
    if (typeof token !== "string" || token.length < 10 || token.length > 4000) return json({ ok: false, why: "bad_token" }, 400);
    const form = new URLSearchParams({
      client_id: Deno.env.get("APPLE_CLIENT_ID")!,
      client_secret: await clientSecret(),
      token,
      token_type_hint: hint === "access_token" ? "access_token" : "refresh_token",
    });
    const r = await fetch("https://appleid.apple.com/auth/revoke", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
    });
    return json({ ok: r.ok, status: r.status });
  } catch (_e) {
    return json({ ok: false, why: "error" }, 500);
  }
});
