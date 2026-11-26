-- ================= identity helpers (fast, evaluated once per statement via (select ...)) =================
create or replace function private.org_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select p.org_id from public.profiles p where p.id = (select auth.uid()) and p.is_active
$$;
create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and p.role = 'admin')
$$;
create or replace function private.is_service() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(current_setting('request.jwt.claim.role', true), (current_setting('request.jwt.claims', true)::jsonb ->> 'role')) = 'service_role'
      or session_user in ('postgres','supabase_admin')
$$;
revoke all on function private.org_id(), private.is_admin(), private.is_service() from public;
grant execute on function private.org_id(), private.is_admin(), private.is_service() to authenticated, service_role;

-- ================= generic triggers =================
create or replace function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

create trigger trg_touch before update on public.organizations   for each row execute function private.touch_updated_at();
create trigger trg_touch before update on public.profiles        for each row execute function private.touch_updated_at();
create trigger trg_touch before update on public.clients         for each row execute function private.touch_updated_at();
create trigger trg_touch before update on public.rate_card_items for each row execute function private.touch_updated_at();

-- ================= numbering =================
create or replace function private.next_number(p_org uuid, p_kind char) returns text
language plpgsql security definer set search_path = '' as $$
declare v_period char(4) := to_char(now() at time zone 'Asia/Riyadh', 'YYMM'); v_n int; v_prefix text;
begin
  insert into private.doc_counters as c (org_id, kind, period, last_value) values (p_org, p_kind, v_period, 1)
  on conflict (org_id, kind, period) do update set last_value = c.last_value + 1
  returning last_value into v_n;
  select doc_prefix into v_prefix from public.organizations where id = p_org;
  return coalesce(v_prefix,'IC') || '-' || p_kind || '-' || v_period || '-' || lpad(v_n::text, 4, '0');
end $$;

-- ================= profiles: users can edit their own name/phone, never role/org/active =================
create or replace function private.guard_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  if private.is_service() or private.is_admin() then return new; end if;
  if new.role is distinct from old.role or new.org_id is distinct from old.org_id
     or new.is_active is distinct from old.is_active or new.email is distinct from old.email then
    raise exception 'Only an admin can change role, organisation, status or email' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger trg_guard before update on public.profiles for each row execute function private.guard_profile();

-- ================= new auth user → profile (invitation-based) =================
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_inv public.invitations; v_org uuid;
begin
  select * into v_inv from public.invitations where email = new.email and accepted_at is null order by created_at desc limit 1;
  if found then
    insert into public.profiles (id, org_id, email, full_name, full_name_ar, role, is_active)
    values (new.id, v_inv.org_id, new.email, coalesce(v_inv.full_name, split_part(new.email,'@',1)), v_inv.full_name_ar, v_inv.role, true);
    update public.invitations set accepted_at = now() where id = v_inv.id;
  else
    select id into v_org from public.organizations order by created_at limit 1;
    if v_org is null then
      insert into public.organizations (name, slug) values ('Influence Craft','influence-craft') returning id into v_org;
    end if;
    -- first user of the organisation bootstraps as admin; anyone else waits for an admin to activate them
    insert into public.profiles (id, org_id, email, full_name, role, is_active)
    values (new.id, v_org, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
            case when exists (select 1 from public.profiles where org_id = v_org) then 'sales'::public.app_role else 'admin'::public.app_role end,
            not exists (select 1 from public.profiles where org_id = v_org));
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

-- ================= owned records: org + owner defaults, ownership rules =================
create or replace function private.owned_before_write() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_admin boolean := private.is_admin(); v_client public.clients;
begin
  if tg_table_name in ('quotations','proposals') then
    select * into v_client from public.clients where id = new.client_id;
    if not found or v_client.deleted_at is not null then raise exception 'Client not found' using errcode = 'P0002'; end if;
    new.org_id   := v_client.org_id;
    new.owner_id := v_client.owner_id;      -- documents always belong to the client's rep
  elsif tg_op = 'INSERT' then
    new.org_id   := coalesce(new.org_id, private.org_id());
    new.owner_id := case when v_admin or private.is_service() then coalesce(new.owner_id, v_uid) else v_uid end;
  elsif new.owner_id is distinct from old.owner_id and not (v_admin or private.is_service()) then
    raise exception 'Only an admin can reassign a client' using errcode = '42501';
  end if;
  if tg_op = 'INSERT' then
    new.created_by := coalesce(new.created_by, v_uid);
    if tg_table_name = 'quotations' and (new.number is null or new.number = '') then new.number := private.next_number(new.org_id, 'Q'); end if;
    if tg_table_name = 'proposals'  and (new.number is null or new.number = '') then new.number := private.next_number(new.org_id, 'P'); end if;
  else
    if tg_table_name in ('quotations','proposals') then
      new.number := old.number;            -- numbers are immutable
      new.version := old.version + 1;
      new.updated_at := now();
    end if;
  end if;
  return new;
end $$;
create trigger trg_owned before insert or update on public.clients    for each row execute function private.owned_before_write();
create trigger trg_owned before insert or update on public.quotations for each row execute function private.owned_before_write();
create trigger trg_owned before insert or update on public.proposals  for each row execute function private.owned_before_write();

-- admin reassigns a client → its documents follow
create or replace function private.client_after_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.owner_id is distinct from old.owner_id then
    update public.quotations set owner_id = new.owner_id where client_id = new.id;
    update public.proposals  set owner_id = new.owner_id where client_id = new.id;
  end if;
  return null;
end $$;
create trigger trg_client_after after update of owner_id on public.clients for each row execute function private.client_after_update();

-- ================= child rows inherit org =================
create or replace function private.child_org() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'quotation_items' then select org_id into new.org_id from public.quotations where id = new.quotation_id;
  else select org_id into new.org_id from public.clients where id = new.client_id; end if;
  return new;
end $$;
create trigger trg_child_org before insert or update on public.quotation_items     for each row execute function private.child_org();
create trigger trg_child_org before insert or update on public.client_social_links for each row execute function private.child_org();

-- ================= quotation totals =================
create or replace function private.quote_amounts() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.discount_amount := round(new.subtotal * new.discount_pct / 100, 2);
  new.vat_amount      := round((new.subtotal - new.discount_amount) * new.vat_pct / 100, 2);
  new.total           := new.subtotal - new.discount_amount + new.vat_amount;
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    if new.status = 'sent' then new.sent_at := coalesce(new.sent_at, now()); end if;
    if new.status in ('accepted','rejected') then new.decided_at := now(); end if;
  end if;
  return new;
end $$;
create trigger trg_amounts before insert or update on public.quotations for each row execute function private.quote_amounts();

create or replace function private.recalc_quotes(p_ids uuid[]) returns void
language sql security definer set search_path = '' as $$
  update public.quotations q
     set subtotal = coalesce(s.sub, 0), influencer_count = coalesce(s.infl, 0)
    from (select x.id, sum(i.line_total) sub, sum(i.qty) filter (where i.tier is not null) infl
            from unnest(p_ids) as x(id) left join public.quotation_items i on i.quotation_id = x.id group by x.id) s
   where q.id = s.id;
$$;
create or replace function private.items_changed() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_ids uuid[];
begin
  if tg_op = 'DELETE' then select array_agg(distinct quotation_id) into v_ids from old_rows;
  elsif tg_op = 'INSERT' then select array_agg(distinct quotation_id) into v_ids from new_rows;
  else select array_agg(distinct quotation_id) into v_ids from (select quotation_id from new_rows union select quotation_id from old_rows) z; end if;
  if v_ids is not null then perform private.recalc_quotes(v_ids); end if;
  return null;
end $$;
create trigger trg_items_ins after insert on public.quotation_items referencing new table as new_rows for each statement execute function private.items_changed();
create trigger trg_items_upd after update on public.quotation_items referencing new table as new_rows old table as old_rows for each statement execute function private.items_changed();
create trigger trg_items_del after delete on public.quotation_items referencing old table as old_rows for each statement execute function private.items_changed();

-- ================= pipeline automation + audit =================
create or replace function private.doc_after_write() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_entity text := case tg_table_name when 'quotations' then 'quotation' when 'proposals' then 'proposal' else 'client' end;
begin
  if tg_op = 'INSERT' then
    insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
    values (new.org_id, (select auth.uid()), v_entity, new.id, 'created',
            case when v_entity = 'client' then jsonb_build_object('brand', new.brand_name) else jsonb_build_object('number', to_jsonb(new) ->> 'number') end);
  elsif v_entity = 'client' then
    if new.stage is distinct from old.stage or new.owner_id is distinct from old.owner_id or new.deleted_at is distinct from old.deleted_at then
      insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
      values (new.org_id, (select auth.uid()), 'client', new.id,
              case when new.deleted_at is not null and old.deleted_at is null then 'deleted' when new.owner_id is distinct from old.owner_id then 'reassigned' else 'stage_changed' end,
              jsonb_build_object('from', old.stage, 'to', new.stage, 'owner_from', old.owner_id, 'owner_to', new.owner_id));
    end if;
  elsif (to_jsonb(new) ->> 'status') is distinct from (to_jsonb(old) ->> 'status') then
    insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
    values (new.org_id, (select auth.uid()), v_entity, new.id, 'status_changed',
            jsonb_build_object('number', to_jsonb(new) ->> 'number', 'from', to_jsonb(old) ->> 'status', 'to', to_jsonb(new) ->> 'status'));
  end if;

  if v_entity in ('quotation','proposal') then
    update public.clients c set
      last_activity_at = now(),
      stage = case
        when v_entity = 'quotation' and (to_jsonb(new) ->> 'status') = 'accepted' then 'won'::public.client_stage
        when (to_jsonb(new) ->> 'status') = 'sent' and c.stage = 'lead' then 'proposal'::public.client_stage
        else c.stage end
    where c.id = new.client_id;
  end if;
  return null;
end $$;
create trigger trg_audit after insert or update on public.clients    for each row execute function private.doc_after_write();
create trigger trg_audit after insert or update on public.quotations for each row execute function private.doc_after_write();
create trigger trg_audit after insert or update on public.proposals  for each row execute function private.doc_after_write();
