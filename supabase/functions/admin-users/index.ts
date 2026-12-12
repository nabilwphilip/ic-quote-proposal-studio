// Influence Craft · admin-users: invite a team member (admins only).
import { createClient } from "npm:@supabase/supabase-js@2";

// New API keys (sb_publishable_/sb_secret_) with fallback to the legacy keys (retired end of 2026).
const envKey = (json: string, legacy: string) => {
  try { const k = JSON.parse(Deno.env.get(json) ?? "{}")?.default; if (k) return k as string; } catch { /* fall back */ }
  return Deno.env.get(legacy)!;
};
const PUBLISHABLE = envKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
const SECRET = envKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const sb = createClient(url, PUBLISHABLE, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } }, auth: { persistSession: false } });
  const admin = createClient(url, SECRET, { auth: { persistSession: false } });

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: { user } } = await sb.auth.getUser(token);
  if (!user) return json({ error: "unauthorized" }, 401);
  const { data: me } = await sb.from("profiles").select("id, org_id, role, is_active").eq("id", user.id).maybeSingle();
  if (!me || me.role !== "admin" || !me.is_active) return json({ error: "forbidden" }, 403);

  let b: any;
  try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  if (b?.action !== "invite") return json({ error: "unknown_action" }, 400);
  const email = String(b.email ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "bad_email" }, 400);
  const ROLES = ["admin", "data_entry", "auditor", "tele_sales", "sales"];
  const role = ROLES.includes(b.role) ? b.role : "sales";
  const redirectTo = typeof b.redirect_to === "string" && /^https:\/\//.test(b.redirect_to) ? b.redirect_to : undefined;

  const { data: exists } = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
  if (exists) return json({ error: "already_member" }, 409);

  const { error: ie } = await admin.from("invitations").upsert({
    org_id: me.org_id, email, role, full_name: b.full_name ?? null, full_name_ar: b.full_name_ar ?? null, invited_by: me.id, accepted_at: null,
  }, { onConflict: "org_id,email" });
  if (ie) return json({ error: "invite_failed", detail: ie.message }, 500);

  const { error: ae } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo, data: { full_name: b.full_name ?? "" } });
  if (ae) return json({ error: "email_failed", detail: ae.message }, 502);
  return json({ ok: true, email, role });
});
