revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

create index if not exists activity_log_actor_fk_idx    on public.activity_log (actor_id);
create index if not exists social_links_org_idx         on public.client_social_links (org_id);
create index if not exists clients_owner_fk_idx         on public.clients (owner_id);
create index if not exists invitations_invited_by_idx   on public.invitations (invited_by);
create index if not exists proposals_owner_fk_idx       on public.proposals (owner_id);
create index if not exists quotation_items_org_idx      on public.quotation_items (org_id);
create index if not exists quotations_owner_fk_idx      on public.quotations (owner_id);

drop policy rate_write on public.rate_card_items;
create policy rate_ins on public.rate_card_items for insert to authenticated with check (org_id = (select private.org_id()) and (select private.is_admin()));
create policy rate_upd on public.rate_card_items for update to authenticated using (org_id = (select private.org_id()) and (select private.is_admin())) with check (org_id = (select private.org_id()) and (select private.is_admin()));
create policy rate_del on public.rate_card_items for delete to authenticated using (org_id = (select private.org_id()) and (select private.is_admin()));
drop policy tpl_write on public.quote_templates;
create policy tpl_ins on public.quote_templates for insert to authenticated with check (org_id = (select private.org_id()) and (select private.is_admin()));
create policy tpl_upd on public.quote_templates for update to authenticated using (org_id = (select private.org_id()) and (select private.is_admin())) with check (org_id = (select private.org_id()) and (select private.is_admin()));
create policy tpl_del on public.quote_templates for delete to authenticated using (org_id = (select private.org_id()) and (select private.is_admin()));

-- doc_counters is internal (only touched by a SECURITY DEFINER function); deny-all is intended
comment on table private.doc_counters is 'Internal numbering counters. No API access by design.';
