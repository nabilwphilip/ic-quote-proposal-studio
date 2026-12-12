-- 015 · covering indexes for the remaining foreign keys (advisor 0001)
create index if not exists activities_actor_fk_idx   on public.activities (actor_id);
create index if not exists branches_city_fk_idx      on public.branches (city_code);
create index if not exists client_contacts_org_idx   on public.client_contacts (org_id);
create index if not exists opp_created_by_idx        on public.opportunities (created_by);
create index if not exists reviews_reviewer_fk_idx   on public.reviews (reviewer_id);
