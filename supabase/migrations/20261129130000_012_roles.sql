-- 012 · New team roles (must be committed before 013 uses them)
alter type public.app_role add value if not exists 'data_entry';
alter type public.app_role add value if not exists 'auditor';
alter type public.app_role add value if not exists 'tele_sales';
create extension if not exists btree_gist with schema extensions;
