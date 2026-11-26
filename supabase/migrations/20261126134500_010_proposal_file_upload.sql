-- Reps can attach their own ready-made proposal (PDF / Word / PowerPoint) instead of, or as well as, the AI draft.
alter table public.proposals
  add column file_path text,
  add column file_name text,
  add column file_size bigint,
  add column file_mime text,
  add column file_uploaded_at timestamptz;
alter table public.proposals
  add constraint proposals_file_size_chk check (file_size is null or file_size between 1 and 20971520),
  add constraint proposals_file_mime_chk check (file_mime is null or file_mime in (
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation')),
  add constraint proposals_file_path_chk check (file_path is null or file_path like (org_id::text || '/' || id::text || '/%'));
grant update (file_path, file_name, file_size, file_mime, file_uploaded_at) on public.proposals to authenticated;

-- Private bucket: <org_id>/<proposal_id>/<file>
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('proposal-files', 'proposal-files', false, 20971520, array[
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Access to a file = access to its proposal (same rule as the proposals table)
create or replace function private.can_access_proposal_file(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.proposals p
    where p.id::text = (storage.foldername(p_name))[2]
      and p.org_id::text = (storage.foldername(p_name))[1]
      and p.org_id = private.org_id()
      and p.deleted_at is null
      and (p.owner_id = (select auth.uid()) or private.is_admin()))
$$;
revoke all on function private.can_access_proposal_file(text) from public;
grant execute on function private.can_access_proposal_file(text) to authenticated;

create policy proposal_files_select on storage.objects for select to authenticated
  using (bucket_id = 'proposal-files' and private.can_access_proposal_file(name));
create policy proposal_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'proposal-files' and private.can_access_proposal_file(name));
create policy proposal_files_update on storage.objects for update to authenticated
  using (bucket_id = 'proposal-files' and private.can_access_proposal_file(name))
  with check (bucket_id = 'proposal-files' and private.can_access_proposal_file(name));
create policy proposal_files_delete on storage.objects for delete to authenticated
  using (bucket_id = 'proposal-files' and private.can_access_proposal_file(name));
