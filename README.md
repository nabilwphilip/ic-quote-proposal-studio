# Influence Craft · Quote & Proposal Studio

Internal sales tool for the Influence Craft team: clients, bilingual (EN/AR) quotations in three
templates, and 9-section influencer-campaign proposals written by Claude, with branded A4 PDF export.

**Live:** deployed on Vercel from the `main` branch.
**Backend:** Supabase project `mqrnjtvdscogbjbrcvis` (Postgres 17, eu-west-1).

## Architecture

| Layer | What | Where |
|---|---|---|
| Front end | Static site (no build step): `index.html`, `assets/app.js`, `assets/app.css` | Vercel |
| Auth | Supabase Auth (email + password, invitations, password reset) | Supabase |
| Data API | PostgREST over Postgres, protected by Row Level Security | Supabase |
| Business logic | Triggers + SQL functions (`save_quotation`, `dashboard_summary`, `whoami`) | `supabase/migrations` |
| AI | Edge Function `generate-proposal` calls the Anthropic API with a server-side key | `supabase/functions` |
| Team | Edge Function `admin-users` sends invitations (admins only) | `supabase/functions` |

### Security model
* Every table has RLS. **Admins see everything in their organisation; sales reps see only their own clients and the quotations/proposals of those clients.**
* Quotation totals, VAT, document numbers, ownership and versions are computed by the database. The browser cannot write them (column-level grants).
* Reps cannot reassign clients or change their own role/status (trigger guard). Anonymous users have no table access.
* One live client per phone number per organisation (prevents two reps chasing the same lead).
* Optimistic locking: saving an out-of-date quotation returns a conflict instead of overwriting a colleague's work.
* Activity log of creates, status changes, reassignments and deletes.
* `organizations` table + `org_id` on every row: ready for white-label agencies.

### Performance
Tested with 20,000 clients / 40,000 quotations / 120,000 lines: list pages 0.4–5 ms, trigram search ~10 ms,
full admin dashboard ~0.3 s (one RPC call). Indexes cover every foreign key and every list/filter path.

## Setup checklist (one time)
1. **Supabase → Authentication → URL Configuration:** set *Site URL* to the Vercel production URL and add it to *Redirect URLs* (needed for invitation and password-reset emails).
2. **First admin:** Supabase → Authentication → Users → *Add user* (email + password, auto-confirm). The first user of the organisation automatically becomes an active **admin**.
3. **Claude:** add the Edge Function secret `ANTHROPIC_API_KEY` (optional `ANTHROPIC_MODEL`, default `claude-sonnet-5-5`). Without it, proposals are drafted by the built-in engine.
4. Invite the sales team from the app (**Sales team → Invite**). Users created by hand in the dashboard (not invited) start **inactive** until an admin activates them.
5. Recommended: enable *Leaked password protection* in Supabase Auth settings.

## Repository layout
```
index.html, config.js, vercel.json, assets/   ← the deployed site
supabase/migrations/                          ← exact SQL applied to the database, in order
supabase/functions/                           ← Edge Functions source
src/                                          ← the source parts that are concatenated into assets/app.js
```
`config.js` holds the Supabase URL and the **publishable** key. It is safe in the browser: all access is enforced by RLS.
