-- 011 · Strong validation & de-duplication
--  * phone numbers normalised to E.164 digits (SA / EG / AE national formats understood) and unique per organisation
--  * client e-mail unique per organisation; stricter e-mail syntax
--  * social accounts normalised (URL, @, case) and unique per organisation and platform
--  * team members: unique e-mail, unique and valid phone
--  * save_client(): one atomic round trip (client + social links) with field-level errors
--  * client_check(): live duplicate check that also works across reps without leaking other reps' data
--  * returning clients: a new quotation/proposal sent to a won/lost client re-opens the pipeline

-- ---------- normalisers ----------
create or replace function private.norm_phone(p text, cc text default 'SA') returns text
language plpgsql immutable parallel safe set search_path = '' as $$
declare d text := regexp_replace(coalesce(p, ''), '[^0-9]', '', 'g');
begin
  if d = '' then return null; end if;
  if left(d, 2) = '00' then d := substr(d, 3); end if;              -- 00966… → 966…
  -- national formats → international
  if coalesce(cc, 'SA') in ('SA', 'AUTO') and d ~ '^05[0-9]{8}$' then return '966' || substr(d, 2); end if;
  if coalesce(cc, 'SA') = 'SA' and d ~ '^5[0-9]{8}$' then return '966' || d; end if;
  if coalesce(cc, 'SA') = 'SA' and d ~ '^01[1-9][0-9]{6}$' then return '966' || substr(d, 2); end if;   -- landline 01x xxx xxxx
  if coalesce(cc, 'SA') in ('EG', 'AUTO') and d ~ '^01[0125][0-9]{8}$' then return '20' || substr(d, 2); end if;
  if cc = 'EG' and d ~ '^1[0125][0-9]{8}$' then return '20' || d; end if;
  if cc = 'EG' and d ~ '^0[2-9][0-9]{7,8}$' then return '20' || substr(d, 2); end if;
  if cc = 'AE' and d ~ '^05[0-9]{8}$' then return '971' || substr(d, 2); end if;
  if cc = 'AE' and d ~ '^0[2-9][0-9]{7}$' then return '971' || substr(d, 2); end if;
  -- international number typed with the national trunk 0 (+966 05…, +20 010…, +971 05…)
  if d ~ '^9660[0-9]{9}$' then return '966' || substr(d, 5); end if;
  if d ~ '^200[0-9]{9,10}$' then return '20' || substr(d, 4); end if;
  if d ~ '^9710[0-9]{8,9}$' then return '971' || substr(d, 5); end if;
  return d;
end $$;

create or replace function private.phone_ok(n text) returns boolean
language sql immutable parallel safe set search_path = '' as $$
  select n is not null and n ~ '^[1-9][0-9]{7,14}$'
     and (n !~ '^966' or n ~ '^966(5[0-9]{8}|1[1-9][0-9]{7}|800[0-9]{7}|9200[0-9]{5})$')
     and (n !~ '^20'  or n ~ '^20(1[0125][0-9]{8}|[2-9][0-9]{7,8})$')
     and (n !~ '^971' or n ~ '^971(5[0-9]{8}|[2-9][0-9]{7}|800[0-9]{2,9})$')
$$;

create or replace function private.email_ok(e text) returns boolean
language sql immutable parallel safe set search_path = '' as $$
  select e ~ '^[A-Za-z0-9._%+''-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,24}$'
     and length(e) <= 254 and e !~ '\.\.'
$$;

-- "https://www.instagram.com/Brand.SA/?hl=en" → "brand.sa";  "@Brand" → "brand";  "https://Brand.sa/ar" → "brand.sa"
create or replace function private.norm_handle(pl text, h text) returns text
language plpgsql immutable parallel safe set search_path = '' as $$
declare s text := lower(btrim(coalesce(h, '')));
begin
  s := regexp_replace(s, '^https?://', '');
  s := regexp_replace(s, '^(www\.|m\.|mobile\.|vm\.)', '');
  s := regexp_replace(s, '[?#].*$', '');
  if pl = 'website' then
    s := split_part(s, '/', 1);
    s := regexp_replace(s, ':[0-9]+$', '');
    return nullif(s, '');
  end if;
  s := regexp_replace(s, '^(instagram\.com|instagr\.am|tiktok\.com|snapchat\.com|x\.com|twitter\.com|youtube\.com|youtu\.be)/', '');
  s := regexp_replace(s, '^(add|@|c|user|channel)/', '');
  s := regexp_replace(s, '^@', '');
  s := split_part(s, '/', 1);
  return nullif(s, '');
end $$;

create or replace function private.handle_ok(pl text, n text) returns boolean
language sql immutable parallel safe set search_path = '' as $$
  select n is not null and case pl
    when 'instagram' then n ~ '^[a-z0-9._]{1,30}$' and n !~ '^\.' and n !~ '\.$' and n !~ '\.\.'
    when 'tiktok'    then n ~ '^[a-z0-9._]{2,24}$' and n !~ '\.$'
    when 'snapchat'  then n ~ '^[a-z][a-z0-9._-]{2,14}$'
    when 'x'         then n ~ '^[a-z0-9_]{1,15}$'
    when 'youtube'   then n ~ '^[a-z0-9._-]{3,100}$'
    when 'website'   then n ~ '^([a-z0-9¡-￿]([a-z0-9¡-￿-]*[a-z0-9¡-￿])?\.)+[a-z¡-￿]{2,24}$'
    else length(n) between 1 and 200 end
$$;


-- enum → text casts are only "stable", so generated columns go through an immutable wrapper
create or replace function private.link_norm(pl public.social_platform, h text) returns text
language sql immutable parallel safe set search_path = '' as $$ select private.norm_handle(pl::text, h) $$;

-- ---------- clients ----------
drop index if exists public.clients_org_phone_uq;
alter table public.clients drop column if exists phone_digits;
alter table public.clients add column phone_e164 text generated always as (private.norm_phone(phone, country::text)) stored;
alter table public.clients drop constraint if exists clients_phone_check;
alter table public.clients drop constraint if exists clients_email_check;
alter table public.clients add constraint clients_phone_valid check (private.phone_ok(phone_e164) and length(phone) <= 30);
alter table public.clients add constraint clients_email_valid check (email is null or private.email_ok(email::text));
alter table public.clients add constraint clients_country_valid check (country ~ '^[A-Z]{2}$');
create unique index clients_org_phone_uq on public.clients (org_id, phone_e164) where deleted_at is null;
create unique index clients_org_email_uq on public.clients (org_id, email) where deleted_at is null and email is not null;
create index clients_brand_trgm_idx on public.clients using gin (lower(brand_name) extensions.gin_trgm_ops) where deleted_at is null;
grant insert (country) on public.clients to authenticated;
grant update (country) on public.clients to authenticated;

-- ---------- social links ----------
alter table public.client_social_links add column handle_norm text generated always as (private.link_norm(platform, handle)) stored;
alter table public.client_social_links add column active boolean not null default true;
alter table public.client_social_links add constraint links_handle_valid check (private.handle_ok(platform::text, handle_norm));
create unique index links_org_platform_handle_uq on public.client_social_links (org_id, platform, handle_norm) where active;
create index links_client_idx on public.client_social_links (client_id);

-- links follow their client's soft delete / restore
create or replace function private.client_links_active() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.client_social_links set active = (new.deleted_at is null) where client_id = new.id;
  return null;
end $$;
create trigger trg_links_active after update of deleted_at on public.clients
  for each row when (old.deleted_at is distinct from new.deleted_at) execute function private.client_links_active();

-- links of a deleted client are inserted inactive
create or replace function private.link_defaults() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.active := not exists (select 1 from public.clients c where c.id = new.client_id and c.deleted_at is not null);
  return new;
end $$;
create trigger trg_link_defaults before insert on public.client_social_links for each row execute function private.link_defaults();

-- ---------- team members ----------
alter table public.profiles add column if not exists phone_e164 text generated always as (private.norm_phone(phone, 'AUTO')) stored;
create unique index if not exists profiles_email_uq on public.profiles (email);
create unique index if not exists profiles_org_phone_uq on public.profiles (org_id, phone_e164) where phone_e164 is not null;

create or replace function private.validate_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.full_name := btrim(coalesce(new.full_name, ''));
  if tg_op = 'UPDATE' and new.full_name = '' then raise exception 'name_required' using errcode = '22023'; end if;
  if length(new.full_name) > 120 or length(coalesce(new.full_name_ar, '')) > 120
     or length(coalesce(new.job_title, '')) > 120 or length(coalesce(new.job_title_ar, '')) > 120 then
    raise exception 'too_long' using errcode = '22023';
  end if;
  new.phone := nullif(btrim(coalesce(new.phone, '')), '');
  if new.phone is not null and (tg_op = 'INSERT' or new.phone is distinct from old.phone)
     and not private.phone_ok(private.norm_phone(new.phone, 'AUTO')) then
    raise exception 'invalid_phone' using errcode = '22023';
  end if;
  return new;
end $$;
create trigger trg_validate_profile before insert or update on public.profiles for each row execute function private.validate_profile();

-- ---------- duplicate check (works across reps; reveals only the owner's name for other reps' clients) ----------
create or replace function public.client_check(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_org uuid := private.org_id(); v_uid uuid := (select auth.uid()); v_admin boolean := private.is_admin();
  v_id uuid := nullif(p->>'id', '')::uuid;
  v_phone text := private.norm_phone(p->>'phone', coalesce(nullif(p->>'country', ''), 'SA'));
  v_email text := lower(nullif(btrim(coalesce(p->>'email', '')), ''));
  v_brand text := lower(btrim(coalesce(p->>'brand', '')));
  v_out jsonb := '[]'::jsonb; r record; k text; v text;
begin
  if v_uid is null or v_org is null then return v_out; end if;
  if v_phone is not null then
    for r in select c.id, c.brand_name, c.owner_id, pr.full_name from public.clients c join public.profiles pr on pr.id = c.owner_id
             where c.org_id = v_org and c.deleted_at is null and c.phone_e164 = v_phone and c.id is distinct from v_id limit 1 loop
      v_out := v_out || jsonb_build_object('field', 'phone', 'hard', true, 'mine', r.owner_id = v_uid or v_admin, 'owner', r.full_name,
               'id', case when r.owner_id = v_uid or v_admin then r.id end, 'brand', case when r.owner_id = v_uid or v_admin then r.brand_name end);
    end loop;
  end if;
  if v_email is not null then
    for r in select c.id, c.brand_name, c.owner_id, pr.full_name from public.clients c join public.profiles pr on pr.id = c.owner_id
             where c.org_id = v_org and c.deleted_at is null and c.email = v_email::extensions.citext and c.id is distinct from v_id limit 1 loop
      v_out := v_out || jsonb_build_object('field', 'email', 'hard', true, 'mine', r.owner_id = v_uid or v_admin, 'owner', r.full_name,
               'id', case when r.owner_id = v_uid or v_admin then r.id end, 'brand', case when r.owner_id = v_uid or v_admin then r.brand_name end);
    end loop;
  end if;
  for k, v in select key, value from jsonb_each_text(coalesce(p->'social', '{}'::jsonb)) loop
    continue when private.norm_handle(k, v) is null;
    for r in select c.id, c.brand_name, c.owner_id, pr.full_name from public.client_social_links l
             join public.clients c on c.id = l.client_id join public.profiles pr on pr.id = c.owner_id
             where l.org_id = v_org and l.active and l.platform::text = k and l.handle_norm = private.norm_handle(k, v)
               and c.id is distinct from v_id limit 1 loop
      v_out := v_out || jsonb_build_object('field', k, 'hard', true, 'mine', r.owner_id = v_uid or v_admin, 'owner', r.full_name,
               'id', case when r.owner_id = v_uid or v_admin then r.id end, 'brand', case when r.owner_id = v_uid or v_admin then r.brand_name end);
    end loop;
  end loop;
  -- soft warning: a very similar brand name already exists
  if length(v_brand) >= 3 then
    for r in select c.id, c.brand_name, c.owner_id, pr.full_name from public.clients c join public.profiles pr on pr.id = c.owner_id
             where c.org_id = v_org and c.deleted_at is null and c.id is distinct from v_id
               and lower(c.brand_name) operator(extensions.%) v_brand
               and extensions.similarity(lower(c.brand_name), v_brand) >= 0.6
             order by extensions.similarity(lower(c.brand_name), v_brand) desc limit 1 loop
      v_out := v_out || jsonb_build_object('field', 'brand', 'hard', false, 'mine', r.owner_id = v_uid or v_admin, 'owner', r.full_name,
               'id', case when r.owner_id = v_uid or v_admin then r.id end, 'brand', case when r.owner_id = v_uid or v_admin then r.brand_name end);
    end loop;
  end if;
  return v_out;
end $$;
revoke all on function public.client_check(jsonb) from public, anon;
grant execute on function public.client_check(jsonb) to authenticated;

-- ---------- atomic save: client + social links in one transaction ----------
create or replace function public.save_client(p jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid := nullif(p->>'id', '')::uuid; v_country text := upper(coalesce(nullif(p->>'country', ''), 'SA'));
  v_dups jsonb; v_row public.clients; k text; v text; v_soc jsonb := coalesce(p->'social', '{}'::jsonb);
begin
  if (select auth.uid()) is null then raise exception 'signed_out' using errcode = '42501'; end if;
  -- field validation with precise error keys
  if length(btrim(coalesce(p->>'brand_name', ''))) = 0 then raise exception 'brand_required' using errcode = '22023'; end if;
  if length(btrim(coalesce(p->>'contact_name', ''))) = 0 then raise exception 'contact_required' using errcode = '22023'; end if;
  if not private.phone_ok(private.norm_phone(p->>'phone', v_country)) then raise exception 'invalid_phone' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p->>'email', '')), '') is not null and not private.email_ok(btrim(p->>'email')) then
    raise exception 'invalid_email' using errcode = '22023';
  end if;
  for k, v in select key, value from jsonb_each_text(v_soc) loop
    if k not in ('instagram','tiktok','snapchat','x','youtube','website','other') then raise exception 'invalid_social:%', k using errcode = '22023'; end if;
    if btrim(coalesce(v, '')) <> '' and not private.handle_ok(k, private.norm_handle(k, v)) then
      raise exception 'invalid_social:%', k using errcode = '22023';
    end if;
  end loop;
  -- duplicates (checked across the whole organisation, not only what this rep can see)
  select coalesce(jsonb_agg(e), '[]'::jsonb) into v_dups from jsonb_array_elements(public.client_check(p || jsonb_build_object('brand', ''))) e where (e->>'hard')::boolean;
  if jsonb_array_length(v_dups) > 0 then
    raise exception 'duplicate' using errcode = '23505', detail = v_dups::text;
  end if;

  if v_id is null then
    insert into public.clients (owner_id, brand_name, brand_name_ar, contact_name, contact_name_ar, phone, email, industry, country, city, district, district_ar, source, notes)
    values (nullif(p->>'owner_id', '')::uuid, btrim(p->>'brand_name'), nullif(btrim(coalesce(p->>'brand_name_ar', '')), ''),
            btrim(p->>'contact_name'), nullif(btrim(coalesce(p->>'contact_name_ar', '')), ''), btrim(p->>'phone'),
            nullif(lower(btrim(coalesce(p->>'email', ''))), ''), coalesce(nullif(p->>'industry', ''), 'other')::public.industry, v_country,
            nullif(btrim(coalesce(p->>'city', '')), ''), nullif(btrim(coalesce(p->>'district', '')), ''), nullif(btrim(coalesce(p->>'district_ar', '')), ''),
            nullif(btrim(coalesce(p->>'source', '')), ''), nullif(btrim(coalesce(p->>'notes', '')), ''))
    returning * into v_row;
  else
    update public.clients set
      brand_name = btrim(p->>'brand_name'), brand_name_ar = nullif(btrim(coalesce(p->>'brand_name_ar', '')), ''),
      contact_name = btrim(p->>'contact_name'), contact_name_ar = nullif(btrim(coalesce(p->>'contact_name_ar', '')), ''),
      phone = btrim(p->>'phone'), email = nullif(lower(btrim(coalesce(p->>'email', ''))), ''),
      industry = coalesce(nullif(p->>'industry', ''), 'other')::public.industry, country = v_country,
      city = nullif(btrim(coalesce(p->>'city', '')), ''), district = nullif(btrim(coalesce(p->>'district', '')), ''),
      district_ar = nullif(btrim(coalesce(p->>'district_ar', '')), '')
    where id = v_id and deleted_at is null
      and (p->>'updated_at' is null or date_trunc('milliseconds', updated_at) = date_trunc('milliseconds', (p->>'updated_at')::timestamptz))
    returning * into v_row;
    if not found then
      if exists (select 1 from public.clients where id = v_id and deleted_at is null) then
        raise exception 'conflict' using errcode = '40001';
      end if;
      raise exception 'Client not found' using errcode = 'P0002';
    end if;
    delete from public.client_social_links where client_id = v_id;
  end if;

  insert into public.client_social_links (client_id, platform, handle)
  select v_row.id, key::public.social_platform,
         case when key = 'website' then private.norm_handle('website', value) else private.norm_handle(key, value) end
  from jsonb_each_text(v_soc) where btrim(coalesce(value, '')) <> '';

  return jsonb_build_object('id', v_row.id, 'updated_at', v_row.updated_at);
end $$;
revoke all on function public.save_client(jsonb) from public, anon;
grant execute on function public.save_client(jsonb) to authenticated;

-- ---------- returning clients: a new deal re-opens the pipeline ----------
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
        when (to_jsonb(new) ->> 'status') = 'sent' and (tg_op = 'INSERT' or (to_jsonb(old) ->> 'status') is distinct from 'sent')
             and c.stage in ('lead', 'won', 'lost') then 'proposal'::public.client_stage   -- returning client = new deal
        else c.stage end
    where c.id = new.client_id;
  end if;
  return null;
end $$;
