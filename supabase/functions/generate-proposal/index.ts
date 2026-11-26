// Influence Craft · generate-proposal
// Writes the 9-section proposal with Claude. The caller's JWT is used to read data, so RLS applies:
// a sales rep can only generate proposals for their own clients.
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

const AVG: Record<string, number> = { nano: 9000, micro: 38000, macro: 170000, mega: 650000 };
const SHAPE: Record<string, string> = {
  intro: '"intro": string, max 320 characters',
  objectives: '"objectives": array of exactly 3 strings, max 110 characters each',
  swot: '"swot": {"S":[3 strings],"W":[3 strings],"O":[3 strings],"T":[3 strings]}, each max 95 characters, specific to this brand, district, city and industry',
  goals: '"goals": array of exactly 5 objects {"goal": max 22 characters, "kpi": max 55 characters, "target": max 22 characters}; targets must use the numbers in DATA',
  concept: '"concept": string, max 250 characters, one memorable campaign idea',
  points: '"points": array of exactly 6 objects {"label": max 16 characters, "text": max 115 characters} covering platforms, content formats, audience targeting, visit scheduling, QR proof of visit, quality / compliance',
  niche: '"niche": string, max 40 characters, the creator niches to recruit',
  next: '"next": array of exactly 5 short next steps, max 95 characters each; the first one asks to sign the linked quotation before it expires',
  closing: '"closing": one sentence, max 150 characters',
};
const ALL_KEYS = Object.keys(SHAPE);

function str(v: unknown, max: number): string | null {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
}
function clean(o: any, keys: string[]) {
  const out: Record<string, unknown> = {};
  for (const k of keys) {
    const v = o?.[k];
    if (["intro", "concept", "niche", "closing"].includes(k)) { const s = str(v, 400); if (s) out[k] = s; }
    else if (k === "objectives" || k === "next") { if (Array.isArray(v)) { const a = v.map((z) => str(z, 200)).filter(Boolean); if (a.length >= 3) out[k] = a.slice(0, k === "next" ? 5 : 3); } }
    else if (k === "swot") { if (v && typeof v === "object") { const s: Record<string, string[]> = {}; let ok = true; for (const q of ["S", "W", "O", "T"]) { const a = Array.isArray(v[q]) ? v[q].map((z: unknown) => str(z, 160)).filter(Boolean) : []; if (!a.length) ok = false; s[q] = a.slice(0, 3); } if (ok) out.swot = s; } }
    else if (k === "goals") { if (Array.isArray(v) && v.length >= 3) { const a = v.map((g: any) => ({ goal: str(g?.goal, 60), kpi: str(g?.kpi, 120), target: str(g?.target, 60) })).filter((g) => g.goal && g.kpi && g.target); if (a.length >= 3) out.goals = a.slice(0, 5); } }
    else if (k === "points") { if (Array.isArray(v)) { const a = v.map((g: any) => ({ label: str(g?.label, 40), text: str(g?.text, 200) })).filter((g) => g.label && g.text); if (a.length >= 4) out.points = a.slice(0, 6); } }
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const auth = req.headers.get("Authorization") ?? "";
  const sb = createClient(url, PUBLISHABLE, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const admin = createClient(url, SECRET, { auth: { persistSession: false } });

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: { user } } = await sb.auth.getUser(token);
  if (!user) return json({ error: "unauthorized" }, 401);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  const proposalId = String(body?.proposal_id ?? "");
  const keys: string[] = Array.isArray(body?.sections) && body.sections.length ? body.sections.filter((k: string) => ALL_KEYS.includes(k)) : ALL_KEYS;
  if (!/^[0-9a-f-]{36}$/i.test(proposalId)) return json({ error: "bad_proposal_id" }, 400);

  // RLS-scoped read: fails for proposals the caller may not see
  const { data: p, error: pe } = await sb.from("proposals")
    .select("id, org_id, language, goal, start_date, weeks, notes, content, quotation_id, clients(brand_name, brand_name_ar, contact_name, industry, city, district, client_social_links(platform, handle))")
    .eq("id", proposalId).is("deleted_at", null).maybeSingle();
  if (pe || !p) return json({ error: "not_found" }, 404);

  let q: any = null;
  if (p.quotation_id) {
    const r = await sb.from("quotations").select("number, total, issued_on, valid_until, quotation_items(description_en, tier, qty, unit_price, position)").eq("id", p.quotation_id).maybeSingle();
    q = r.data;
  }
  const mix: Record<string, number> = {};
  for (const i of q?.quotation_items ?? []) if (i.tier) mix[i.tier] = (mix[i.tier] ?? 0) + Number(i.qty);
  if (!q) { mix.nano = 10; mix.micro = 3; }
  const influencers = Object.values(mix).reduce((a, b) => a + b, 0);
  const views = Object.entries(mix).reduce((a, [k, n]) => a + n * (AVG[k] ?? 0), 0);
  const c: any = p.clients;
  const start = new Date(p.start_date + "T12:00:00Z");
  const end = new Date(start.getTime() + (p.weeks * 7 - 1) * 864e5);
  const data = {
    brand: c?.brand_name, brand_ar: c?.brand_name_ar, contact: c?.contact_name, industry: c?.industry, city: c?.city, district: c?.district,
    socials: c?.client_social_links ?? [], campaign_goal: p.goal, start_date: p.start_date, end_date: end.toISOString().slice(0, 10), weeks: p.weeks,
    notes_from_sales_rep: p.notes ?? "", influencers_total: influencers, influencer_mix: mix, estimated_views: views, qr_verified_visits_planned: influencers,
    quotation: q ? { number: q.number, total_incl_vat_sar: Math.round(Number(q.total)), valid_until: q.valid_until,
      items: (q.quotation_items ?? []).sort((a: any, b: any) => a.position - b.position).map((i: any) => ({ item: i.description_en, qty: Number(i.qty), unit_price_sar: Number(i.unit_price) })) } : null,
  };
  const lang = p.language === "ar" ? "Arabic (Modern Standard Arabic, professional Saudi business tone; write numbers with Western digits)" : "English (clear, professional, British spelling)";
  const prompt = `You write client proposals for Influence Craft, a Saudi influencer marketing agency. Its platform IC CRM picks creators by their real average views and by where their audience lives, verifies every branch visit with a unique QR code, and delivers one final report.\nWrite in ${lang}.\nUse only the facts in DATA. Never invent prices, statistics, client history, testimonials or guarantees. Any number you mention must come from DATA. Forecasts are estimates.\nReply with only one JSON object with exactly these keys:\n${keys.map((k) => SHAPE[k]).join("\n")}\nDATA:\n${JSON.stringify(data, null, 1)}`;

  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return json({ error: "ai_not_configured" }, 503);
  const model = Deno.env.get("ANTHROPIC_MODEL") ?? "claude-sonnet-5-5";
  const t0 = Date.now();
  let status = "ok", errMsg: string | null = null, inTok: number | null = null, outTok: number | null = null, parsed: any = null;
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: 4096, messages: [{ role: "user", content: prompt }] }),
    });
    const out = await r.json();
    if (!r.ok) throw new Error(out?.error?.message ?? `anthropic_${r.status}`);
    inTok = out?.usage?.input_tokens ?? null; outTok = out?.usage?.output_tokens ?? null;
    const text = (out.content ?? []).filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
    const m = text.match(/\{[\s\S]*\}/);
    parsed = clean(JSON.parse(m ? m[0] : text), keys);
    if (!Object.keys(parsed).length) throw new Error("empty_or_invalid_json");
  } catch (e) {
    status = "error"; errMsg = String((e as Error).message ?? e).slice(0, 500);
  }
  await admin.from("ai_generations").insert({ org_id: p.org_id, proposal_id: p.id, user_id: user.id, model, sections: keys, input_tokens: inTok, output_tokens: outTok, latency_ms: Date.now() - t0, status, error: errMsg });
  if (status === "error") return json({ error: "ai_failed", detail: errMsg }, 502);

  const content = { ...(p.content ?? {}), ...parsed };
  const { error: ue } = await admin.from("proposals").update({ content, ai_source: "claude", ai_model: model, generated_at: new Date().toISOString() }).eq("id", p.id);
  if (ue) return json({ error: "save_failed", detail: ue.message }, 500);
  return json({ content, model, sections: keys });
});
