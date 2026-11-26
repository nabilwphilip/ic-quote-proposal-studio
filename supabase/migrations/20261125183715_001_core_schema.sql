-- Influence Craft · Quote & Proposal Studio · core schema
create extension if not exists pg_trgm with schema extensions;
create extension if not exists citext with schema extensions;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

-- ---------- enums ----------
create type public.app_role        as enum ('admin','sales');
create type public.client_stage    as enum ('lead','proposal','negotiation','won','lost');
create type public.doc_status      as enum ('draft','sent','accepted','rejected');
create type public.doc_lang        as enum ('en','ar');
create type public.social_platform as enum ('instagram','tiktok','snapchat','x','youtube','website','other');
create type public.influencer_tier as enum ('nano','micro','macro','mega');
create type public.campaign_goal   as enum ('opening','awareness','sales','seasonal');
create type public.industry        as enum ('food','clinic','beauty','retail','real_estate','automotive','hospitality','education','events','other');

-- ---------- organizations (ready for white-label agencies later) ----------
create table public.organizations (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  slug             text not null unique,
  doc_prefix       text not null default 'IC' check (doc_prefix ~ '^[A-Z0-9]{1,6}$'),
  default_currency char(3) not null default 'SAR',
  vat_pct          numeric(5,2) not null default 15 check (vat_pct between 0 and 100),
  settings         jsonb not null default '{}'::jsonb,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ---------- team ----------
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  org_id        uuid not null references public.organizations(id) on delete restrict,
  email         extensions.citext not null,
  full_name     text not null default '',
  full_name_ar  text,
  job_title     text,
  job_title_ar  text,
  phone         text,
  role          public.app_role not null default 'sales',
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index profiles_org_role_idx on public.profiles (org_id, role) where is_active;

create table public.invitations (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.organizations(id) on delete cascade,
  email         extensions.citext not null,
  role          public.app_role not null default 'sales',
  full_name     text,
  full_name_ar  text,
  invited_by    uuid references public.profiles(id) on delete set null,
  accepted_at   timestamptz,
  created_at    timestamptz not null default now(),
  unique (org_id, email)
);
create index invitations_email_idx on public.invitations (email) where accepted_at is null;

-- ---------- clients ----------
create table public.clients (
  id                uuid primary key default gen_random_uuid(),
  org_id            uuid not null references public.organizations(id) on delete restrict,
  owner_id          uuid not null references public.profiles(id) on delete restrict,
  brand_name        text not null check (length(btrim(brand_name)) between 1 and 200),
  brand_name_ar     text check (brand_name_ar is null or length(brand_name_ar) <= 200),
  contact_name      text not null check (length(btrim(contact_name)) between 1 and 200),
  contact_name_ar   text,
  phone             text not null check (phone ~ '^\+?[0-9 ()-]{6,20}$'),
  email             extensions.citext check (email is null or email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  industry          public.industry not null default 'other',
  country           char(2) not null default 'SA',
  city              text,
  district          text,
  district_ar       text,
  stage             public.client_stage not null default 'lead',
  source            text,
  notes             text,
  tags              text[] not null default '{}',
  phone_digits      text generated always as (regexp_replace(phone, '[^0-9]', '', 'g')) stored,
  search_text       text generated always as (
                      lower(coalesce(brand_name,'') || ' ' || coalesce(brand_name_ar,'') || ' ' ||
                            coalesce(contact_name,'') || ' ' || coalesce(contact_name_ar,'') || ' ' ||
                            coalesce(phone,'') || ' ' || coalesce(email::text,'') || ' ' || coalesce(city,''))
                    ) stored,
  last_activity_at  timestamptz not null default now(),
  created_by        uuid references public.profiles(id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  deleted_at        timestamptz
);
-- one live client per phone number per organisation (stops two reps chasing the same lead)
create unique index clients_org_phone_uq on public.clients (org_id, phone_digits) where deleted_at is null;
create index clients_owner_activity_idx on public.clients (org_id, owner_id, last_activity_at desc) where deleted_at is null;
create index clients_org_activity_idx   on public.clients (org_id, last_activity_at desc) where deleted_at is null;
create index clients_org_stage_idx      on public.clients (org_id, stage) where deleted_at is null;
create index clients_search_trgm_idx    on public.clients using gin (search_text extensions.gin_trgm_ops);
create index clients_created_by_idx     on public.clients (created_by);

create table public.client_social_links (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients(id) on delete cascade,
  org_id      uuid not null references public.organizations(id) on delete cascade,
  platform    public.social_platform not null,
  handle      text not null check (length(btrim(handle)) between 1 and 200),
  url         text check (url is null or url ~ '^https?://'),
  created_at  timestamptz not null default now(),
  unique (client_id, platform)
);

-- ---------- catalogue (admin-managed) ----------
create table public.rate_card_items (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.organizations(id) on delete cascade,
  code        text not null,
  name_en     text not null,
  name_ar     text not null,
  tier        public.influencer_tier,
  unit_price  numeric(12,2) not null check (unit_price >= 0),
  is_active   boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (org_id, code)
);

create table public.quote_templates (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.organizations(id) on delete cascade,
  key         text not null check (key in ('exec','grad','min')),
  name_en     text not null,
  name_ar     text not null,
  config      jsonb not null default '{}'::jsonb,
  is_default  boolean not null default false,
  is_active   boolean not null default true,
  unique (org_id, key)
);
create unique index quote_templates_one_default on public.quote_templates (org_id) where is_default;

-- ---------- document numbering (concurrency-safe, per org / kind / month) ----------
create table private.doc_counters (
  org_id      uuid not null references public.organizations(id) on delete cascade,
  kind        char(1) not null check (kind in ('Q','P')),
  period      char(4) not null,           -- YYMM
  last_value  int not null default 0,
  primary key (org_id, kind, period)
);

-- ---------- quotations ----------
create table public.quotations (
  id               uuid primary key default gen_random_uuid(),
  org_id           uuid not null references public.organizations(id) on delete restrict,
  number           text not null,
  client_id        uuid not null references public.clients(id) on delete restrict,
  owner_id         uuid not null references public.profiles(id) on delete restrict,
  template_key     text not null default 'exec' check (template_key in ('exec','grad','min')),
  language         public.doc_lang not null default 'en',
  status           public.doc_status not null default 'draft',
  currency         char(3) not null default 'SAR',
  discount_pct     numeric(5,2) not null default 0 check (discount_pct between 0 and 100),
  vat_pct          numeric(5,2) not null default 15 check (vat_pct between 0 and 100),
  valid_days       int not null default 14 check (valid_days between 1 and 365),
  issued_on        date not null default current_date,
  valid_until      date generated always as (issued_on + valid_days) stored,
  terms_en         text,
  terms_ar         text,
  notes_en         text,
  notes_ar         text,
  subtotal         numeric(14,2) not null default 0,
  discount_amount  numeric(14,2) not null default 0,
  vat_amount       numeric(14,2) not null default 0,
  total            numeric(14,2) not null default 0,
  influencer_count int not null default 0,
  version          int not null default 1,
  sent_at          timestamptz,
  decided_at       timestamptz,
  created_by       uuid references public.profiles(id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  deleted_at       timestamptz,
  unique (org_id, number)
);
create index quotations_owner_idx     on public.quotations (org_id, owner_id, issued_on desc) where deleted_at is null;
create index quotations_org_date_idx  on public.quotations (org_id, issued_on desc) where deleted_at is null;
create index quotations_client_idx    on public.quotations (client_id);
create index quotations_open_idx      on public.quotations (org_id, valid_until) where status = 'sent' and deleted_at is null;
create index quotations_created_by_idx on public.quotations (created_by);

create table public.quotation_items (
  id            uuid primary key default gen_random_uuid(),
  quotation_id  uuid not null references public.quotations(id) on delete cascade,
  org_id        uuid not null references public.organizations(id) on delete cascade,
  rate_item_id  uuid references public.rate_card_items(id) on delete set null,
  position      smallint not null default 0,
  description_en text not null check (length(btrim(description_en)) between 1 and 300),
  description_ar text check (description_ar is null or length(description_ar) <= 300),
  tier          public.influencer_tier,
  qty           numeric(10,2) not null default 1 check (qty >= 0),
  unit_price    numeric(12,2) not null default 0 check (unit_price >= 0),
  line_total    numeric(14,2) generated always as (round(qty * unit_price, 2)) stored
);
create index quotation_items_quote_idx on public.quotation_items (quotation_id, position);
create index quotation_items_rate_idx  on public.quotation_items (rate_item_id);

-- ---------- proposals ----------
create table public.proposals (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.organizations(id) on delete restrict,
  number        text not null,
  client_id     uuid not null references public.clients(id) on delete restrict,
  owner_id      uuid not null references public.profiles(id) on delete restrict,
  quotation_id  uuid references public.quotations(id) on delete set null,
  language      public.doc_lang not null default 'en',
  goal          public.campaign_goal not null default 'opening',
  start_date    date not null default (current_date + 7),
  weeks         smallint not null default 4 check (weeks between 3 and 12),
  notes         text check (notes is null or length(notes) <= 2000),
  status        public.doc_status not null default 'draft',
  content       jsonb not null default '{}'::jsonb,
  ai_source     text check (ai_source in ('claude','engine','manual')),
  ai_model      text,
  generated_at  timestamptz,
  version       int not null default 1,
  sent_at       timestamptz,
  created_by    uuid references public.profiles(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz,
  unique (org_id, number)
);
create index proposals_owner_idx    on public.proposals (org_id, owner_id, updated_at desc) where deleted_at is null;
create index proposals_org_idx      on public.proposals (org_id, updated_at desc) where deleted_at is null;
create index proposals_client_idx   on public.proposals (client_id);
create index proposals_quote_idx    on public.proposals (quotation_id);
create index proposals_created_by_idx on public.proposals (created_by);

-- ---------- AI usage ledger ----------
create table public.ai_generations (
  id             bigint generated always as identity primary key,
  org_id         uuid not null references public.organizations(id) on delete cascade,
  proposal_id    uuid references public.proposals(id) on delete cascade,
  user_id        uuid references public.profiles(id) on delete set null,
  model          text,
  sections       text[],
  input_tokens   int,
  output_tokens  int,
  latency_ms     int,
  status         text not null check (status in ('ok','error')),
  error          text,
  created_at     timestamptz not null default now()
);
create index ai_generations_org_time_idx on public.ai_generations (org_id, created_at desc);
create index ai_generations_proposal_idx on public.ai_generations (proposal_id);
create index ai_generations_user_idx     on public.ai_generations (user_id);

-- ---------- audit trail (append-only; BRIN keeps it cheap at millions of rows) ----------
create table public.activity_log (
  id          bigint generated always as identity primary key,
  org_id      uuid not null references public.organizations(id) on delete cascade,
  actor_id    uuid references public.profiles(id) on delete set null,
  entity      text not null check (entity in ('client','quotation','proposal','profile')),
  entity_id   uuid not null,
  action      text not null,
  meta        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index activity_log_time_brin  on public.activity_log using brin (created_at);
create index activity_log_entity_idx on public.activity_log (entity, entity_id, created_at desc);
create index activity_log_actor_idx  on public.activity_log (org_id, actor_id, created_at desc);
