create or replace function private.doc_after_write() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_entity text := case tg_table_name when 'quotations' then 'quotation' when 'proposals' then 'proposal' else 'client' end;
  n jsonb := to_jsonb(new);
  o jsonb := case when tg_op = 'UPDATE' then to_jsonb(old) else '{}'::jsonb end;
  v_uid uuid := (select auth.uid());
begin
  if tg_op = 'INSERT' then
    insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
    values (new.org_id, v_uid, v_entity, new.id, 'created',
            case when v_entity = 'client' then jsonb_build_object('brand', n->>'brand_name') else jsonb_build_object('number', n->>'number') end);
  elsif v_entity = 'client' then
    if (n->>'stage') is distinct from (o->>'stage') or (n->>'owner_id') is distinct from (o->>'owner_id') or (n->>'deleted_at') is distinct from (o->>'deleted_at') then
      insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
      values (new.org_id, v_uid, 'client', new.id,
              case when (n->>'deleted_at') is not null and (o->>'deleted_at') is null then 'deleted'
                   when (n->>'owner_id') is distinct from (o->>'owner_id') then 'reassigned' else 'stage_changed' end,
              jsonb_build_object('from', o->>'stage', 'to', n->>'stage', 'owner_from', o->>'owner_id', 'owner_to', n->>'owner_id'));
    end if;
  elsif (n->>'status') is distinct from (o->>'status') then
    insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
    values (new.org_id, v_uid, v_entity, new.id, 'status_changed',
            jsonb_build_object('number', n->>'number', 'from', o->>'status', 'to', n->>'status'));
  end if;

  if v_entity in ('quotation','proposal') then
    update public.clients c set
      last_activity_at = now(),
      stage = case
        when v_entity = 'quotation' and (n->>'status') = 'accepted' then 'won'::public.client_stage
        when (n->>'status') = 'sent' and c.stage = 'lead' then 'proposal'::public.client_stage
        else c.stage end
    where c.id = (n->>'client_id')::uuid;
  end if;
  return null;
end $$;

create or replace function private.child_org() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n jsonb := to_jsonb(new);
begin
  if tg_table_name = 'quotation_items' then select org_id into new.org_id from public.quotations where id = (n->>'quotation_id')::uuid;
  else select org_id into new.org_id from public.clients where id = (n->>'client_id')::uuid; end if;
  return new;
end $$;
