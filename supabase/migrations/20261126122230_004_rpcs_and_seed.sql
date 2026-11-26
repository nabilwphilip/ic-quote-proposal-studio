-- documents: reps soft-delete (deleted_at); only admins hard-delete
drop policy if exists q_rw on public.quotations;
drop policy if exists p_rw on public.proposals;
create policy q_select on public.quotations for select to authenticated using (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())));
create policy q_insert on public.quotations for insert to authenticated with check (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())));
create policy q_update on public.quotations for update to authenticated using (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin()))) with check (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())));
create policy q_delete on public.quotations for delete to authenticated using (org_id = (select private.org_id()) and (select private.is_admin()));
create policy p_select on public.proposals for select to authenticated using (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())));
create policy p_insert on public.proposals for insert to authenticated with check (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())));
create policy p_update on public.proposals for update to authenticated using (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin()))) with check (org_id = (select private.org_id()) and (owner_id = (select auth.uid()) or (select private.is_admin())));
create policy p_delete on public.proposals for delete to authenticated using (org_id = (select private.org_id()) and (select private.is_admin()));

create or replace function public.save_quotation(p jsonb) returns public.quotations
language plpgsql security invoker set search_path = '' as $$
declare v public.quotations; v_id uuid := nullif(p->>'id','')::uuid; v_vat numeric;
begin
  if jsonb_typeof(coalesce(p->'items','[]'::jsonb)) <> 'array' then raise exception 'items must be an array' using errcode = '22023'; end if;
  if v_id is null then
    select vat_pct into v_vat from public.organizations where id = (select private.org_id());
    insert into public.quotations (client_id, template_key, language, status, discount_pct, vat_pct, valid_days, terms_en, terms_ar, notes_en, notes_ar)
    values ((p->>'client_id')::uuid, coalesce(p->>'template_key','exec'), coalesce(p->>'language','en')::public.doc_lang,
            coalesce(p->>'status','draft')::public.doc_status, coalesce((p->>'discount_pct')::numeric,0), coalesce(v_vat,15),
            coalesce((p->>'valid_days')::int,14), p->>'terms_en', p->>'terms_ar', p->>'notes_en', p->>'notes_ar')
    returning * into v;
  else
    update public.quotations set
      template_key = coalesce(p->>'template_key', template_key), language = coalesce((p->>'language')::public.doc_lang, language),
      status = coalesce((p->>'status')::public.doc_status, status), discount_pct = coalesce((p->>'discount_pct')::numeric, discount_pct),
      valid_days = coalesce((p->>'valid_days')::int, valid_days), terms_en = p->>'terms_en', terms_ar = p->>'terms_ar',
      notes_en = p->>'notes_en', notes_ar = p->>'notes_ar'
    where id = v_id and deleted_at is null and (p->>'version' is null or version = (p->>'version')::int)
    returning * into v;
    if not found then raise exception 'This quotation was changed by someone else. Reload and try again.' using errcode = '40001'; end if;
    delete from public.quotation_items where quotation_id = v.id;
  end if;
  insert into public.quotation_items (quotation_id, rate_item_id, position, description_en, description_ar, tier, qty, unit_price)
  select v.id, nullif(e->>'rate_item_id','')::uuid, (o - 1)::smallint, coalesce(nullif(e->>'description_en',''), e->>'description_ar'),
         nullif(e->>'description_ar',''), nullif(e->>'tier','')::public.influencer_tier,
         coalesce((e->>'qty')::numeric, 1), coalesce((e->>'unit_price')::numeric, 0)
  from jsonb_array_elements(coalesce(p->'items','[]'::jsonb)) with ordinality as t(e, o);
  select * into v from public.quotations where id = v.id;
  return v;
end $$;
revoke all on function public.save_quotation(jsonb) from public, anon;
grant execute on function public.save_quotation(jsonb) to authenticated;

create or replace function public.dashboard_summary() returns jsonb
language sql stable security invoker set search_path = '' as $$
with q as (select id, number, client_id, owner_id, status, total, issued_on, valid_until from public.quotations where deleted_at is null),
     c as (select id, owner_id, stage, created_at, brand_name, brand_name_ar from public.clients where deleted_at is null)
select jsonb_build_object(
  'kpis', (select jsonb_build_object(
      'pipeline', coalesce(sum(total) filter (where status = 'sent'), 0), 'pipeline_count', count(*) filter (where status = 'sent'),
      'won', coalesce(sum(total) filter (where status = 'accepted'), 0), 'won_count', count(*) filter (where status = 'accepted'),
      'decided', count(*) filter (where status in ('accepted','rejected'))) from q),
  'clients', (select jsonb_build_object('total', count(*), 'new_week', count(*) filter (where created_at > now() - interval '7 days')) from c),
  'stages', (select coalesce(jsonb_agg(jsonb_build_object('stage', s.stage, 'count', s.n, 'value', s.v) order by s.stage), '[]'::jsonb)
             from (select c.stage, count(distinct c.id) n, coalesce(sum(q.total) filter (where q.status <> 'rejected'), 0) v
                   from c left join q on q.client_id = c.id group by c.stage) s),
  'monthly', (select coalesce(jsonb_agg(jsonb_build_object('month', to_char(m, 'YYYY-MM'), 'quoted', coalesce(x.quoted, 0), 'won', coalesce(x.won, 0)) order by m), '[]'::jsonb)
              from generate_series(date_trunc('month', now()) - interval '5 months', date_trunc('month', now()), interval '1 month') m
              left join (select date_trunc('month', issued_on) mo, sum(total) filter (where status <> 'draft') quoted, sum(total) filter (where status = 'accepted') won
                         from q group by 1) x on x.mo = m),
  'reps', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.full_name, 'name_ar', p.full_name_ar, 'pipeline', coalesce(r.pipe, 0), 'won', coalesce(r.won, 0), 'clients', coalesce(r2.n, 0)) order by coalesce(r.pipe, 0) desc), '[]'::jsonb)
           from public.profiles p
           left join (select owner_id, sum(total) filter (where status = 'sent') pipe, sum(total) filter (where status = 'accepted') won from q group by 1) r on r.owner_id = p.id
           left join (select owner_id, count(*) n from c group by 1) r2 on r2.owner_id = p.id
           where p.role = 'sales' and p.is_active and (p.id = (select auth.uid()) or (select private.is_admin()))),
  'attention', jsonb_build_object(
      'expiring', (select coalesce(jsonb_agg(to_jsonb(e)), '[]'::jsonb) from (select q.id, q.number, q.valid_until, c.brand_name, c.brand_name_ar from q join c on c.id = q.client_id where q.status = 'sent' and q.valid_until <= current_date + 10 order by q.valid_until limit 10) e),
      'drafts', (select coalesce(jsonb_agg(to_jsonb(e)), '[]'::jsonb) from (select q.id, q.number, c.brand_name, c.brand_name_ar from q join c on c.id = q.client_id where q.status = 'draft' order by q.issued_on desc limit 10) e),
      'leads_without_quote', (select coalesce(jsonb_agg(to_jsonb(e)), '[]'::jsonb) from (select c.id, c.brand_name, c.brand_name_ar from c where c.stage = 'lead' and not exists (select 1 from q where q.client_id = c.id) order by c.created_at desc limit 10) e),
      'proposal_drafts', (select coalesce(jsonb_agg(to_jsonb(e)), '[]'::jsonb) from (select p.id, p.number, c.brand_name, c.brand_name_ar from public.proposals p join c on c.id = p.client_id where p.status = 'draft' and p.deleted_at is null order by p.updated_at desc limit 10) e))
)
$$;
revoke all on function public.dashboard_summary() from public, anon;
grant execute on function public.dashboard_summary() to authenticated;

create or replace function public.whoami() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('profile', to_jsonb(p), 'org', to_jsonb(o))
  from public.profiles p left join public.organizations o on o.id = p.org_id where p.id = (select auth.uid())
$$;
revoke all on function public.whoami() from public, anon;
grant execute on function public.whoami() to authenticated;

insert into public.organizations (name, slug, doc_prefix) values ('Influence Craft', 'influence-craft', 'IC') on conflict (slug) do nothing;
insert into public.rate_card_items (org_id, code, name_en, name_ar, tier, unit_price, sort_order)
select o.id, x.code, x.en, x.ar, x.tier::public.influencer_tier, x.price, x.ord from public.organizations o,
 (values ('nano','Nano influencer (under 10K) · visit + 1 video','مؤثر نانو (أقل من 10 آلاف) · زيارة + فيديو','nano',800,1),
         ('micro','Micro influencer (10K–100K) · visit + 1 video','مؤثر مايكرو (10 آلاف – 100 ألف) · زيارة + فيديو','micro',2500,2),
         ('macro','Macro influencer (100K–1M) · visit + 1 video','مؤثر ماكرو (100 ألف – مليون) · زيارة + فيديو','macro',9000,3),
         ('mega','Mega influencer (1M+) · visit + 1 video','مؤثر ميجا (أكثر من مليون) · زيارة + فيديو','mega',25000,4),
         ('mgmt','Campaign management & coordination','إدارة الحملة والتنسيق',null,6000,5),
         ('qr','QR visit verification (per branch)','التحقق من الزيارات بكود QR (لكل فرع)',null,1500,6),
         ('review','Content review before publishing','مراجعة المحتوى قبل النشر',null,1000,7),
         ('report','Final campaign report (IC CRM)','التقرير النهائي للحملة (IC CRM)',null,0,8)) as x(code,en,ar,tier,price,ord)
where o.slug = 'influence-craft' on conflict (org_id, code) do nothing;
insert into public.quote_templates (org_id, key, name_en, name_ar, is_default)
select o.id, x.k, x.en, x.ar, x.d from public.organizations o,
 (values ('exec','Executive','تنفيذي',true),('grad','Gradient','متدرّج',false),('min','Minimal','بسيط',false)) as x(k,en,ar,d)
where o.slug = 'influence-craft' on conflict (org_id, key) do nothing;
