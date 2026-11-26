-- trusted context = server (service_role JWT) or no end-user at all (migrations / dashboard SQL).
-- Any request carrying an end-user identity is never trusted, whatever the database session is.
create or replace function private.is_service() returns boolean
language sql stable set search_path = '' as $$
  select (select auth.uid()) is null
      or coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') = 'service_role'
$$;
