create or replace function private.next_number(p_org uuid, p_kind char) returns text
language plpgsql security definer set search_path = '' as $$
declare v_period char(4) := to_char(now() at time zone 'Asia/Riyadh', 'YYMM'); v_n int; v_prefix text;
begin
  insert into private.doc_counters as c (org_id, kind, period, last_value) values (p_org, p_kind, v_period, 1)
  on conflict (org_id, kind, period) do update set last_value = c.last_value + 1
  returning last_value into v_n;
  select doc_prefix into v_prefix from public.organizations where id = p_org;
  return coalesce(v_prefix,'IC') || '-' || p_kind || '-' || v_period || '-' || lpad(v_n::text, greatest(4, length(v_n::text)), '0');
end $$;
