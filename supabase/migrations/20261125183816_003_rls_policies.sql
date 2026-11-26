alter table public.organizations       enable row level security;
alter table public.profiles            enable row level security;
alter table public.invitations         enable row level security;
alter table public.clients             enable row level security;
alter table public.client_social_links enable row level security;
alter table public.rate_card_items     enable row level security;
alter table public.quote_templates     enable row level security;
alter table public.quotations          enable row level security;
alter table public.quotation_items     enable row level security;
alter table public.proposals           enable row level security;
alter table public.ai_generations      enable row level security;
alter table public.activity_log        enable row level security;
alter table private.doc_counters       enable row level security;

-- anon gets nothing anywhere
revoke all on all tables in schema public from anon;

-- organizations
create policy org_read  on public.organizations for select to authenticated using (id = (select private.org_id()));
create policy org_admin on public.organizations for update to authenticated using (id = (select private.org_id()) and (select private.is_admin())) with check (id = (select private.org_id()));

-- profiles (team list is visible inside the org; edit self or admin)
create policy prof_read   on public.profiles for select to authenticated using (org_id = (select private.org_id()) or id = (select auth.uid()));
create policy prof_update on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (org_id = (select private.org_id()) and (select private.is_admin())))
  with check (org_id = (select private.org_id()) or id = (select auth.uid()));

-- invitations: admin only
create policy inv_admin on public.invitations for all to authenticated
  using (org_id = (select private.org_id()) and (select private.is_admin()))
  with check (org_id = (select private.org_id()) and (select private.is_admin()));

-- clients: rep sees own, admin sees all in org; only admin hard-deletes
create policy cli_select on public.clients for select to authenticated
  using (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())));
create policy cli_insert on public.clients for insert to authenticated
  with check (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())));
create policy cli_update on public.clients for update to authenticated
  using (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())))
  with check (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())));
create policy cli_delete on public.clients for delete to authenticated
  using (org_id = (select private.org_id()) and (select private.is_admin()));

create policy links_all on public.client_social_links for all to authenticated
  using (exists (select 1 from public.clients c where c.id = client_id and c.org_id = (select private.org_id()) and (c.owner_id = (select auth.uid()) or (select private.is_admin()))))
  with check (exists (select 1 from public.clients c where c.id = client_id and c.org_id = (select private.org_id()) and (c.owner_id = (select auth.uid()) or (select private.is_admin()))));

-- catalogue: read for the org, write for admin
create policy rate_read  on public.rate_card_items for select to authenticated using (org_id = (select private.org_id()));
create policy rate_write on public.rate_card_items for all to authenticated using (org_id = (select private.org_id()) and (select private.is_admin())) with check (org_id = (select private.org_id()) and (select private.is_admin()));
create policy tpl_read   on public.quote_templates for select to authenticated using (org_id = (select private.org_id()));
create policy tpl_write  on public.quote_templates for all to authenticated using (org_id = (select private.org_id()) and (select private.is_admin())) with check (org_id = (select private.org_id()) and (select private.is_admin()));

-- quotations / proposals
create policy q_rw on public.quotations for all to authenticated
  using (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())))
  with check (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())));
create policy qi_rw on public.quotation_items for all to authenticated
  using (exists (select 1 from public.quotations q where q.id = quotation_id and q.org_id = (select private.org_id()) and (q.owner_id = (select auth.uid()) or (select private.is_admin()))))
  with check (exists (select 1 from public.quotations q where q.id = quotation_id and q.org_id = (select private.org_id()) and (q.owner_id = (select auth.uid()) or (select private.is_admin()))));
create policy p_rw on public.proposals for all to authenticated
  using (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())))
  with check (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())));

-- AI ledger + audit: read own (admin reads all); writes only by triggers / server
create policy ai_read  on public.ai_generations for select to authenticated using (org_id = (select private.org_id()) and (user_id = (select auth.uid()) or (select private.is_admin())));
create policy log_read on public.activity_log   for select to authenticated using (org_id = (select private.org_id()) and (actor_id = (select auth.uid()) or (select private.is_admin())));

-- column-level hardening: computed / system columns are not client-writable
revoke insert, update on public.quotations from authenticated;
grant insert (client_id, template_key, language, status, currency, discount_pct, vat_pct, valid_days, issued_on, terms_en, terms_ar, notes_en, notes_ar, deleted_at) on public.quotations to authenticated;
grant update (template_key, language, status, discount_pct, vat_pct, valid_days, issued_on, terms_en, terms_ar, notes_en, notes_ar, deleted_at) on public.quotations to authenticated;
revoke insert, update on public.proposals from authenticated;
grant insert (client_id, quotation_id, language, goal, start_date, weeks, notes, status, content, ai_source, deleted_at) on public.proposals to authenticated;
grant update (quotation_id, language, goal, start_date, weeks, notes, status, content, ai_source, deleted_at) on public.proposals to authenticated;
revoke insert, update on public.clients from authenticated;
grant insert (owner_id, brand_name, brand_name_ar, contact_name, contact_name_ar, phone, email, industry, country, city, district, district_ar, stage, source, notes, tags) on public.clients to authenticated;
grant update (owner_id, brand_name, brand_name_ar, contact_name, contact_name_ar, phone, email, industry, country, city, district, district_ar, stage, source, notes, tags, deleted_at) on public.clients to authenticated;
revoke insert, update on public.profiles from authenticated;
grant update (full_name, full_name_ar, job_title, job_title_ar, phone, role, is_active) on public.profiles to authenticated;
revoke insert, update, delete on public.ai_generations, public.activity_log from authenticated;
