-- 014 · Decision reports: funnel, people performance, segments, reasons, SLAs, target
alter table public.organizations add column if not exists sales_target numeric(14,2) not null default 50000 check (sales_target >= 0);
alter table public.organizations add column if not exists target_until date not null default date '2026-12-31';

create index if not exists reviews_org_date_idx on public.reviews (org_id, created_at);
create index if not exists meetings_org_created_idx on public.meetings (org_id, created_at);
create index if not exists clients_org_created_idx on public.clients (org_id, created_at) where deleted_at is null;

create or replace function public.team_report(p_from date default (current_date - 29), p_to date default current_date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_org uuid := private.org_id(); f timestamptz := p_from::timestamptz; t timestamptz := (p_to + 1)::timestamptz; v jsonb;
begin
  if not private.has_role(array['admin']) then raise exception 'Only an admin can open team reports' using errcode = '42501'; end if;
  if p_to < p_from or p_to - p_from > 366 then raise exception 'invalid:range' using errcode = '22023'; end if;

  with b as (select * from public.clients where org_id = v_org and deleted_at is null and created_at >= f and created_at < t),
       a as (select * from public.activities where org_id = v_org and created_at >= f and created_at < t),
       m as (select * from public.meetings where org_id = v_org and created_at >= f and created_at < t),
       q as (select * from public.quotations where org_id = v_org and deleted_at is null and issued_on >= p_from and issued_on <= p_to),
       rv as (select * from public.reviews where org_id = v_org and created_at >= f and created_at < t),
       o as (select * from public.opportunities where org_id = v_org and opened_at >= f and opened_at < t)
  select jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to),
    'funnel', jsonb_build_object(
      'collected', (select count(*) from b),
      'submitted', (select count(*) from b where status in ('submitted','approved','rejected') or submitted_at is not null),
      'approved',  (select count(*) from b where status = 'approved'),
      'rejected_now', (select count(*) from b where status = 'rejected'),
      'contacted', (select count(distinct client_id) from a where kind in ('call','whatsapp')),
      'reached',   (select count(distinct client_id) from a where outcome in ('interested','replied','call_back','meeting_booked')),
      'meetings_booked', (select count(*) from m),
      'meetings_done', (select count(*) from m where status = 'done'),
      'quotes_sent', (select count(*) from q where status in ('sent','accepted','rejected')),
      'won', (select count(*) from q where status = 'accepted'),
      'won_value', (select coalesce(sum(total), 0) from q where status = 'accepted')),
    'people', (select coalesce(jsonb_agg(x order by x->>'role', x->>'name'), '[]'::jsonb) from (
      select jsonb_build_object('id', p.id, 'name', p.full_name, 'name_ar', p.full_name_ar, 'role', p.role,
        'entered', (select count(*) from b where b.created_by = p.id),
        'approved', (select count(*) from b where b.created_by = p.id and b.status = 'approved'),
        'rejections', (select count(*) from rv join public.clients c on c.id = rv.client_id where c.created_by = p.id and rv.decision = 'rejected'),
        'avg_quality', (select round(avg(quality)) from b where b.created_by = p.id),
        'reviews', (select count(*) from rv where rv.reviewer_id = p.id),
        'review_hours', (select round(avg(extract(epoch from rv.created_at - c.submitted_at) / 3600)::numeric, 1)
                         from rv join public.clients c on c.id = rv.client_id where rv.reviewer_id = p.id and c.submitted_at is not null and rv.created_at >= c.submitted_at),
        'calls', (select count(*) from a where a.actor_id = p.id and a.kind = 'call'),
        'whatsapps', (select count(*) from a where a.actor_id = p.id and a.kind = 'whatsapp'),
        'reached', (select count(distinct a.client_id) from a where a.actor_id = p.id and a.outcome in ('interested','replied','call_back','meeting_booked')),
        'booked', (select count(*) from m where m.booked_by = p.id),
        'meetings', (select count(*) from m where m.sales_id = p.id),
        'done', (select count(*) from m where m.sales_id = p.id and m.status = 'done'),
        'no_show', (select count(*) from m where m.sales_id = p.id and m.status = 'no_show'),
        'quotes_sent', (select count(*) from q where q.owner_id = p.id and q.status in ('sent','accepted','rejected')),
        'won', (select count(*) from q where q.owner_id = p.id and q.status = 'accepted'),
        'won_value', (select coalesce(sum(total), 0) from q where q.owner_id = p.id and q.status = 'accepted')) x
      from public.profiles p where p.org_id = v_org and p.is_active) s),
    'segments', jsonb_build_object(
      'industry', (select coalesce(jsonb_agg(jsonb_build_object('key', k, 'brands', n, 'meetings', mt, 'won', w, 'won_value', wv) order by wv desc, n desc), '[]'::jsonb) from (
          select c.industry::text k, count(distinct c.id) n,
                 count(distinct mm.id) mt, count(distinct qq.id) filter (where qq.status = 'accepted') w, coalesce(sum(qq.total) filter (where qq.status = 'accepted'), 0) wv
          from b c left join public.meetings mm on mm.client_id = c.id left join public.quotations qq on qq.client_id = c.id and qq.deleted_at is null
          group by 1) s),
      'city', (select coalesce(jsonb_agg(jsonb_build_object('key', k, 'brands', n, 'meetings', mt, 'won', w, 'won_value', wv) order by wv desc, n desc), '[]'::jsonb) from (
          select coalesce(c.city_code, 'unknown') k, count(distinct c.id) n,
                 count(distinct mm.id) mt, count(distinct qq.id) filter (where qq.status = 'accepted') w, coalesce(sum(qq.total) filter (where qq.status = 'accepted'), 0) wv
          from b c left join public.meetings mm on mm.client_id = c.id left join public.quotations qq on qq.client_id = c.id and qq.deleted_at is null
          group by 1) s),
      'source', (select coalesce(jsonb_agg(jsonb_build_object('key', k, 'brands', n, 'meetings', mt, 'won', w, 'won_value', wv) order by wv desc, n desc), '[]'::jsonb) from (
          select coalesce(c.source, 'unknown') k, count(distinct c.id) n,
                 count(distinct mm.id) mt, count(distinct qq.id) filter (where qq.status = 'accepted') w, coalesce(sum(qq.total) filter (where qq.status = 'accepted'), 0) wv
          from b c left join public.meetings mm on mm.client_id = c.id left join public.quotations qq on qq.client_id = c.id and qq.deleted_at is null
          group by 1) s)),
    'reasons', jsonb_build_object(
      'reject', (select coalesce(jsonb_object_agg(r, n), '{}'::jsonb) from (select unnest(reasons) r, count(*) n from rv where decision = 'rejected' group by 1) s),
      'lost', (select coalesce(jsonb_object_agg(lost_reason, n), '{}'::jsonb) from (select lost_reason, count(*) n from public.opportunities
               where org_id = v_org and stage = 'lost' and closed_at >= f and closed_at < t group by 1) s),
      'outcomes', (select coalesce(jsonb_object_agg(outcome, n), '{}'::jsonb) from (select outcome, count(*) n from a where kind in ('call','whatsapp') group by 1) s)),
    'sla', jsonb_build_object(
      'review_overdue', (select count(*) from public.clients where org_id = v_org and deleted_at is null and status = 'submitted' and submitted_at < now() - interval '24 hours'),
      'first_contact_overdue', (select count(*) from public.clients where org_id = v_org and deleted_at is null and status = 'approved' and contact_state = 'new'
                                  and attempts = 0 and approved_at < now() - interval '48 hours' and tele_id is not null),
      'followups_overdue', (select count(*) from public.clients where org_id = v_org and deleted_at is null and next_action_at < now() and contact_state in ('contacting','reached')),
      'unassigned', (select count(*) from public.clients where org_id = v_org and deleted_at is null and status = 'approved' and tele_id is null and owner_id is null),
      'meetings_to_close', (select count(*) from public.meetings where org_id = v_org and status = 'scheduled' and upper(slot) < now())),
    'target', (select jsonb_build_object('target', o2.sales_target, 'until', o2.target_until,
                 'won', (select coalesce(sum(total), 0) from public.quotations where org_id = v_org and deleted_at is null and status = 'accepted'
                           and coalesce(decided_at::date, issued_on) >= date_trunc('year', o2.target_until)::date and coalesce(decided_at::date, issued_on) <= o2.target_until),
                 'open_value', (select coalesce(sum(expected_value), 0) from public.opportunities where org_id = v_org and stage not in ('won','lost')))
               from public.organizations o2 where o2.id = v_org),
    'quality', jsonb_build_object(
      'avg', (select round(avg(quality)) from public.clients where org_id = v_org and deleted_at is null),
      'bands', (select jsonb_build_object('high', count(*) filter (where quality >= 80), 'mid', count(*) filter (where quality between 50 and 79), 'low', count(*) filter (where quality < 50))
                from public.clients where org_id = v_org and deleted_at is null))
  ) into v;
  return v;
end $$;
revoke all on function public.team_report(date, date) from public, anon;
grant execute on function public.team_report(date, date) to authenticated;

-- each person's own work queue counters (fast badge numbers for the menu)
create or replace function public.my_queue() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'role', private.my_role(),
    'drafts',    (select count(*) from public.clients where org_id = private.org_id() and deleted_at is null and created_by = (select auth.uid()) and status = 'draft'),
    'rejected',  (select count(*) from public.clients where org_id = private.org_id() and deleted_at is null and created_by = (select auth.uid()) and status = 'rejected'),
    'to_review', case when private.has_role(array['admin','auditor']) then (select count(*) from public.clients where org_id = private.org_id() and deleted_at is null and status = 'submitted') else 0 end,
    'to_call',   (select count(*) from public.clients where org_id = private.org_id() and deleted_at is null and status = 'approved' and tele_id = (select auth.uid())
                    and contact_state in ('new','contacting','reached') and (next_action_at is null or next_action_at <= now() + interval '1 hour')),
    'meetings_today', (select count(*) from public.meetings where org_id = private.org_id() and status = 'scheduled' and (sales_id = (select auth.uid()) or booked_by = (select auth.uid()))
                         and lower(slot) < (current_date + 1)::timestamptz and upper(slot) > current_date::timestamptz),
    'meetings_to_close', (select count(*) from public.meetings where org_id = private.org_id() and status = 'scheduled' and sales_id = (select auth.uid()) and upper(slot) < now()))
$$;
revoke all on function public.my_queue() from public, anon;
grant execute on function public.my_queue() to authenticated;

grant update (sales_target, target_until) on public.organizations to authenticated;
