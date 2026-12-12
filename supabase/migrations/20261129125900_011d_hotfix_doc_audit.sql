-- 011d · HOTFIX: migration 011 re-introduced a direct `new.brand_name` reference in the audit trigger.
-- PL/pgSQL resolves record fields even in CASE branches that are not taken, so creating a quotation
-- or proposal failed with: record "new" has no field "brand_name". Read every field through to_jsonb(new).
create or replace function private.doc_after_write() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_entity text := case tg_table_name when 'quotations' then 'quotation' when 'proposals' then 'proposal' else 'client' end;
        n jsonb := to_jsonb(new); o jsonb;
begin
  if tg_op = 'UPDATE' then o := to_jsonb(old); end if;
  if tg_op = 'INSERT' then
    insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
    values (new.org_id, (select auth.uid()), v_entity, new.id, 'created',
            case when v_entity = 'client' then jsonb_build_object('brand', n->>'brand_name') else jsonb_build_object('number', n->>'number') end);
  elsif v_entity = 'client' then
    if (n->>'stage') is distinct from (o->>'stage') or (n->>'owner_id') is distinct from (o->>'owner_id') or (n->>'deleted_at') is distinct from (o->>'deleted_at') then
      insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
      values (new.org_id, (select auth.uid()), 'client', new.id,
              case when (n->>'deleted_at') is not null and (o->>'deleted_at') is null then 'deleted' when (n->>'owner_id') is distinct from (o->>'owner_id') then 'reassigned' else 'stage_changed' end,
              jsonb_build_object('from', o->>'stage', 'to', n->>'stage', 'owner_from', o->>'owner_id', 'owner_to', n->>'owner_id'));
    end if;
  elsif (n->>'status') is distinct from (o->>'status') then
    insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
    values (new.org_id, (select auth.uid()), v_entity, new.id, 'status_changed', jsonb_build_object('number', n->>'number', 'from', o->>'status', 'to', n->>'status'));
  end if;
  if v_entity in ('quotation','proposal') then
    update public.clients c set last_activity_at = now(),
      stage = case
        when v_entity = 'quotation' and (n->>'status') = 'accepted' then 'won'::public.client_stage
        when (n->>'status') = 'sent' and (tg_op = 'INSERT' or (o->>'status') is distinct from 'sent') and c.stage in ('lead','won','lost') then 'proposal'::public.client_stage
        else c.stage end
    where c.id = new.client_id;
  end if;
  return null;
end $$;
