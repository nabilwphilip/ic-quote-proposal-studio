create or replace function private.owned_before_write() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_admin boolean := private.is_admin(); v_client public.clients;
begin
  if tg_table_name in ('quotations','proposals') then
    select * into v_client from public.clients where id = new.client_id;
    if not found or v_client.deleted_at is not null then raise exception 'Client not found' using errcode = 'P0002'; end if;
    new.org_id   := v_client.org_id;
    new.owner_id := v_client.owner_id;
    if tg_op = 'INSERT' then
      new.created_by := coalesce(new.created_by, v_uid);
      if new.number is null or new.number = '' then
        new.number := private.next_number(new.org_id, case when tg_table_name = 'quotations' then 'Q' else 'P' end);
      end if;
    else
      new.number := old.number;
      new.version := old.version + 1;
      new.updated_at := now();
    end if;
    return new;
  end if;
  -- clients
  if tg_op = 'INSERT' then
    new.org_id   := coalesce(new.org_id, private.org_id());
    new.owner_id := case when v_admin or private.is_service() then coalesce(new.owner_id, v_uid) else v_uid end;
    new.created_by := coalesce(new.created_by, v_uid);
  elsif new.owner_id is distinct from old.owner_id and not (v_admin or private.is_service()) then
    raise exception 'Only an admin can reassign a client' using errcode = '42501';
  end if;
  return new;
end $$;
