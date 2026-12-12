-- 013 · CRM structure: brands → branches, multiple contacts with multiple phones, deals (opportunities),
--        activity log, meetings, data-quality review cycle, quality score, field-level change log,
--        and five roles: admin · data_entry · auditor · tele_sales · sales.
-- "clients" stays the brand table so existing quotations/proposals keep working.

-- Saudi landlines are 01X XXX XXXX (10 digits): area 11–19 + 7-digit subscriber. 011 had a 9-digit rule.
create or replace function private.norm_phone(p text, cc text default 'SA') returns text
language plpgsql immutable parallel safe set search_path = '' as $$
declare d text := regexp_replace(coalesce(p, ''), '[^0-9]', '', 'g');
begin
  if d = '' then return null; end if;
  if left(d, 2) = '00' then d := substr(d, 3); end if;
  if coalesce(cc, 'SA') in ('SA', 'AUTO') and d ~ '^05[0-9]{8}$' then return '966' || substr(d, 2); end if;
  if coalesce(cc, 'SA') = 'SA' and d ~ '^5[0-9]{8}$' then return '966' || d; end if;
  if coalesce(cc, 'SA') = 'SA' and d ~ '^01[1-9][0-9]{7}$' then return '966' || substr(d, 2); end if;
  if coalesce(cc, 'SA') = 'SA' and d ~ '^(800|9200)[0-9]{5,7}$' then return '966' || d; end if;
  if coalesce(cc, 'SA') in ('EG', 'AUTO') and d ~ '^01[0125][0-9]{8}$' then return '20' || substr(d, 2); end if;
  if cc = 'EG' and d ~ '^1[0125][0-9]{8}$' then return '20' || d; end if;
  if cc = 'EG' and d ~ '^0[2-9][0-9]{7,8}$' then return '20' || substr(d, 2); end if;
  if cc = 'AE' and d ~ '^05[0-9]{8}$' then return '971' || substr(d, 2); end if;
  if cc = 'AE' and d ~ '^0[2-9][0-9]{7}$' then return '971' || substr(d, 2); end if;
  if d ~ '^9660[0-9]{9}$' then return '966' || substr(d, 5); end if;
  if d ~ '^200[0-9]{9,10}$' then return '20' || substr(d, 4); end if;
  if d ~ '^9710[0-9]{8,9}$' then return '971' || substr(d, 5); end if;
  return d;
end $$;
do $$ begin
  assert private.norm_phone('0119876543','SA') = '966119876543';
  assert private.phone_ok(private.norm_phone('0119876543','SA'));
  assert private.phone_ok(private.norm_phone('0126543210','SA'));
  assert private.phone_ok(private.norm_phone('920012345','SA'));
  assert private.norm_phone('0554903176','SA') = '966554903176';
end $$;

-- ============ helpers ============
create or replace function private.my_role() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select p.role from public.profiles p where p.id = (select auth.uid()) and p.is_active
$$;
create or replace function private.has_role(r text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and p.role::text = any (r))
$$;

-- ============ controlled vocabularies ============
create type public.data_status    as enum ('draft','submitted','approved','rejected');
create type public.contact_state  as enum ('new','contacting','reached','meeting_booked','not_interested','unreachable','do_not_contact');
create type public.contact_role   as enum ('owner','general_manager','marketing_manager','branch_manager','operations','finance','agency','other');
create type public.activity_kind  as enum ('call','whatsapp','email','meeting','note');
create type public.activity_outcome as enum ('no_answer','busy','wrong_number','not_interested','call_back','interested','meeting_booked','message_sent','replied','meeting_done','no_show','other');
create type public.deal_stage     as enum ('new','contacting','meeting_booked','meeting_done','proposal','negotiation','won','lost');
create type public.meeting_status as enum ('scheduled','done','no_show','rescheduled','cancelled');
create type public.meeting_kind   as enum ('in_person','online','phone');

create table public.cities (
  code text primary key check (code ~ '^[a-z_]{2,40}$'),
  country char(2) not null default 'SA',
  name_en text not null, name_ar text not null,
  sort smallint not null default 100
);
create table public.sub_industries (
  code text primary key check (code ~ '^[a-z_]{2,40}$'),
  industry public.industry not null,
  name_en text not null, name_ar text not null,
  sort smallint not null default 100
);
create index sub_industries_industry_idx on public.sub_industries (industry);

insert into public.cities (code, country, name_en, name_ar, sort) values
 ('online','SA','Online only','متجر إلكتروني فقط',0),('riyadh','SA','Riyadh','الرياض',1),('jeddah','SA','Jeddah','جدة',2),('makkah','SA','Makkah','مكة المكرمة',3),('madinah','SA','Madinah','المدينة المنورة',4),
 ('dammam','SA','Dammam','الدمام',5),('khobar','SA','Al Khobar','الخبر',6),('dhahran','SA','Dhahran','الظهران',7),('qatif','SA','Qatif','القطيف',8),('jubail','SA','Jubail','الجبيل',9),
 ('ahsa','SA','Al Ahsa','الأحساء',10),('hafr_albatin','SA','Hafr Al Batin','حفر الباطن',11),('taif','SA','Taif','الطائف',12),('abha','SA','Abha','أبها',13),('khamis_mushait','SA','Khamis Mushait','خميس مشيط',14),
 ('jazan','SA','Jazan','جازان',15),('najran','SA','Najran','نجران',16),('tabuk','SA','Tabuk','تبوك',17),('hail','SA','Hail','حائل',18),('buraidah','SA','Buraidah','بريدة',19),('unaizah','SA','Unaizah','عنيزة',20),
 ('arar','SA','Arar','عرعر',21),('sakaka','SA','Sakaka','سكاكا',22),('al_baha','SA','Al Baha','الباحة',23),('yanbu','SA','Yanbu','ينبع',24),('kharj','SA','Al Kharj','الخرج',25),('alula','SA','AlUla','العلا',26),
 ('cairo','EG','Cairo','القاهرة',50),('giza','EG','Giza','الجيزة',51),('alexandria','EG','Alexandria','الإسكندرية',52),
 ('dubai','AE','Dubai','دبي',60),('abu_dhabi','AE','Abu Dhabi','أبوظبي',61),('sharjah','AE','Sharjah','الشارقة',62),
 ('kuwait_city','KW','Kuwait City','مدينة الكويت',70),('doha','QA','Doha','الدوحة',71),('manama','BH','Manama','المنامة',72),('muscat','OM','Muscat','مسقط',73),('amman','JO','Amman','عمّان',74);

insert into public.sub_industries (code, industry, name_en, name_ar, sort) values
 ('restaurant','food','Restaurant','مطعم',1),('cafe','food','Café','مقهى',2),('fast_food','food','Fast food','وجبات سريعة',3),('shawarma','food','Shawarma & grills','شاورما ومشويات',4),
 ('bakery','food','Bakery & sweets','مخابز وحلويات',5),('cloud_kitchen','food','Cloud kitchen','مطبخ سحابي',6),('catering','food','Catering','تموين حفلات',7),
 ('dental','clinic','Dental clinic','عيادة أسنان',10),('derma','clinic','Dermatology & laser','جلدية وليزر',11),('cosmetic','clinic','Cosmetic surgery','تجميل',12),('medical_center','clinic','Medical center','مجمع طبي',13),('physio','clinic','Physiotherapy','علاج طبيعي',14),
 ('salon','beauty','Salon','صالون',20),('spa','beauty','Spa','سبا',21),('cosmetics_brand','beauty','Cosmetics brand','علامة مستحضرات',22),('perfume','beauty','Perfumes & oud','عطور وعود',23),
 ('fashion','retail','Fashion','أزياء',30),('electronics','retail','Electronics','إلكترونيات',31),('furniture','retail','Furniture & home','أثاث ومنزل',32),('ecommerce','retail','E-commerce','متجر إلكتروني',33),('jewelry','retail','Jewelry','مجوهرات',34),('grocery','retail','Grocery','بقالة وسوبرماركت',35),
 ('developer','real_estate','Developer','مطوّر عقاري',40),('brokerage','real_estate','Brokerage','وساطة عقارية',41),
 ('dealer','automotive','Car dealer','وكالة سيارات',50),('car_service','automotive','Car service & detailing','صيانة وتلميع',51),('car_rental','automotive','Car rental','تأجير سيارات',52),
 ('hotel','hospitality','Hotel','فندق',60),('resort','hospitality','Resort & chalets','منتجع وشاليهات',61),('entertainment','hospitality','Entertainment venue','ترفيه',62),
 ('school','education','School','مدرسة',70),('training','education','Training center','مركز تدريب',71),('university','education','University','جامعة',72),
 ('event_org','events','Event organiser','منظم فعاليات',80),('exhibition','events','Exhibition','معرض',81),
 ('gym','other','Gym & fitness','نادي رياضي',90),('services','other','Services','خدمات',91),('other','other','Other','أخرى',99);

grant select on public.cities, public.sub_industries to authenticated;
alter table public.cities enable row level security;
alter table public.sub_industries enable row level security;
create policy cities_read on public.cities for select to authenticated using (true);
create policy subind_read on public.sub_industries for select to authenticated using (true);

create or replace function private.cr_ok(v text) returns boolean language sql immutable parallel safe set search_path = '' as $$ select v ~ '^[1-7][0-9]{9}$' $$;
create or replace function private.vat_ok(v text) returns boolean language sql immutable parallel safe set search_path = '' as $$ select v ~ '^3[0-9]{13}3$' $$;
-- link-in-bio / marketplace hosts are not a brand's own website (and would collide across brands)
create or replace function private.own_site_ok(v text) returns boolean language sql immutable parallel safe set search_path = '' as $$
  select v is not null and private.handle_ok('website', v) and v !~* '(^|\.)(linktr\.ee|bio\.link|beacons\.ai|linkin\.bio|lnk\.bio|taplink\.cc|campsite\.bio|wa\.me|instagram\.com|tiktok\.com|snapchat\.com|x\.com|twitter\.com|facebook\.com|youtube\.com|google\.com|goo\.gl|salla\.sa|zid\.store|mystore\.com|linkedin\.com)$'
$$;
create or replace function private.maps_ok(v text) returns boolean language sql immutable parallel safe set search_path = '' as $$
  select v ~* '^https://(www\.)?(google\.[a-z.]+/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl/maps)(/|\?|$)' and length(v) <= 1000
$$;

-- ============ brands (clients) ============
alter table public.clients
  add column legal_name text check (legal_name is null or length(btrim(legal_name)) between 2 and 200),
  add column cr_number text check (cr_number is null or private.cr_ok(cr_number)),
  add column vat_number text check (vat_number is null or private.vat_ok(vat_number)),
  add column website text check (website is null or private.own_site_ok(website)),
  add column sub_industry text references public.sub_industries(code),
  add column city_code text references public.cities(code),
  add column status public.data_status not null default 'draft',
  add column submitted_at timestamptz,
  add column reviewed_at timestamptz,
  add column reviewed_by uuid references public.profiles(id) on delete set null,
  add column review_note text check (review_note is null or length(review_note) <= 2000),
  add column reject_reasons text[] not null default '{}',
  add column approved_at timestamptz,
  add column tele_id uuid references public.profiles(id) on delete set null,
  add column contact_state public.contact_state not null default 'new',
  add column attempts smallint not null default 0 check (attempts between 0 and 999),
  add column last_contacted_at timestamptz,
  add column next_action_at timestamptz,
  add column recycle_at timestamptz,
  add column quality smallint not null default 0 check (quality between 0 and 100);

alter table public.clients add constraint clients_source_valid check (source is null or source in
  ('google_maps','instagram','tiktok','snapchat','x','website','referral','event','inbound','cold_list','sales_own','other'));
alter table public.clients add constraint clients_reject_reasons_valid check (reject_reasons <@ array
  ['wrong_phone','not_decision_maker','duplicate','closed_business','wrong_industry','wrong_location','missing_social','fake_or_unverifiable','incomplete','other']::text[]);

-- contact details move to contacts; the brand keeps a synced copy of its primary contact for fast lists
alter table public.clients alter column contact_name drop not null, alter column phone drop not null;
alter table public.clients drop constraint if exists clients_contact_name_check;
alter table public.clients drop constraint if exists clients_phone_valid;
alter table public.clients add constraint clients_contact_name_check check (contact_name is null or length(btrim(contact_name)) between 1 and 200);
alter table public.clients add constraint clients_phone_valid check (phone is null or (private.phone_ok(phone_e164) and length(phone) <= 30));
drop index if exists public.clients_org_phone_uq;
drop index if exists public.clients_org_email_uq;
alter table public.clients alter column owner_id drop not null;

create unique index clients_org_cr_uq      on public.clients (org_id, cr_number)  where deleted_at is null and cr_number is not null;
create unique index clients_org_vat_uq     on public.clients (org_id, vat_number) where deleted_at is null and vat_number is not null;
create unique index clients_org_website_uq on public.clients (org_id, website)    where deleted_at is null and website is not null;
create index clients_status_idx  on public.clients (org_id, status, submitted_at) where deleted_at is null;
create index clients_tele_idx    on public.clients (org_id, tele_id, contact_state, next_action_at) where deleted_at is null;
create index clients_creator_idx on public.clients (org_id, created_by, status) where deleted_at is null;
create index clients_city_idx    on public.clients (city_code);
create index clients_subind_idx  on public.clients (sub_industry);
create index clients_reviewer_idx on public.clients (reviewed_by);
create index clients_tele_fk_idx on public.clients (tele_id);

grant insert (legal_name, cr_number, vat_number, website, sub_industry, city_code) on public.clients to authenticated;
grant update (legal_name, cr_number, vat_number, website, sub_industry, city_code) on public.clients to authenticated;

-- ============ branches ============
create table public.branches (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete cascade,
  name text check (name is null or length(btrim(name)) between 1 and 120),
  name_ar text check (name_ar is null or length(btrim(name_ar)) between 1 and 120),
  city_code text not null references public.cities(code),
  district text check (district is null or length(district) <= 120),
  district_ar text check (district_ar is null or length(district_ar) <= 120),
  maps_url text check (maps_url is null or private.maps_ok(maps_url)),
  lat numeric(9,6) check (lat is null or lat between -90 and 90),
  lng numeric(9,6) check (lng is null or lng between -180 and 180),
  is_main boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index branches_client_idx on public.branches (client_id);
create index branches_org_city_idx on public.branches (org_id, city_code);
create unique index branches_one_main on public.branches (client_id) where is_main;
create unique index branches_maps_uq on public.branches (org_id, maps_url) where maps_url is not null;

-- ============ contacts (people) · phones · brand links ============
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  full_name text not null check (length(btrim(full_name)) between 2 and 120),
  full_name_ar text check (full_name_ar is null or length(btrim(full_name_ar)) between 2 and 120),
  email extensions.citext check (email is null or private.email_ok(email::text)),
  language public.doc_lang not null default 'ar',
  best_time text not null default 'any' check (best_time in ('morning','afternoon','evening','any')),
  whatsapp_consent boolean not null default false,
  consent_source text check (consent_source is null or consent_source in ('verbal','written','inbound','form','other')),
  consent_at timestamptz,
  notes text check (notes is null or length(notes) <= 2000),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contacts_consent_complete check (not whatsapp_consent or consent_source is not null)
);
create unique index contacts_org_email_uq on public.contacts (org_id, email) where email is not null;
create index contacts_creator_idx on public.contacts (created_by);
create index contacts_name_trgm_idx on public.contacts using gin (lower(full_name) extensions.gin_trgm_ops);

create table public.contact_phones (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  phone text not null check (length(phone) <= 30),
  country char(2) not null default 'SA' check (country ~ '^[A-Z]{2}$'),
  phone_e164 text generated always as (private.norm_phone(phone, country::text)) stored,
  is_whatsapp boolean not null default true,
  is_primary boolean not null default false,
  is_valid boolean not null default true,
  label text check (label is null or label in ('mobile','work','office','other')),
  created_at timestamptz not null default now(),
  constraint contact_phones_valid check (private.phone_ok(phone_e164))
);
create unique index contact_phones_org_uq on public.contact_phones (org_id, phone_e164);
create unique index contact_phones_one_primary on public.contact_phones (contact_id) where is_primary;
create index contact_phones_contact_idx on public.contact_phones (contact_id);

create table public.client_contacts (
  client_id uuid not null references public.clients(id) on delete cascade,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  org_id uuid not null references public.organizations(id) on delete restrict,
  role public.contact_role not null default 'other',
  title text check (title is null or length(title) <= 120),
  is_primary boolean not null default false,
  is_decision_maker boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (client_id, contact_id)
);
create unique index client_contacts_one_primary on public.client_contacts (client_id) where is_primary;
create index client_contacts_contact_idx on public.client_contacts (contact_id);

-- ============ deals ============
alter table private.doc_counters drop constraint if exists doc_counters_kind_check;
alter table private.doc_counters add constraint doc_counters_kind_check check (kind in ('Q','P','D'));

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete restrict,
  number text not null,
  stage public.deal_stage not null default 'new',
  tele_id uuid references public.profiles(id) on delete set null,
  owner_id uuid references public.profiles(id) on delete set null,
  expected_value numeric(14,2) check (expected_value is null or expected_value >= 0),
  lost_reason text check (lost_reason is null or lost_reason in ('price','timing','no_budget','competitor','no_response','not_fit','in_house','other')),
  lost_note text check (lost_note is null or length(lost_note) <= 2000),
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, number),
  constraint opp_lost_has_reason check (stage <> 'lost' or lost_reason is not null)
);
create index opp_client_idx on public.opportunities (client_id, opened_at desc);
create index opp_org_stage_idx on public.opportunities (org_id, stage, opened_at desc);
create index opp_owner_idx on public.opportunities (owner_id);
create index opp_tele_idx on public.opportunities (tele_id);
create unique index opp_one_open on public.opportunities (client_id) where stage not in ('won','lost');

alter table public.quotations add column opportunity_id uuid references public.opportunities(id) on delete set null;
alter table public.proposals  add column opportunity_id uuid references public.opportunities(id) on delete set null;
create index quotations_opp_idx on public.quotations (opportunity_id);
create index proposals_opp_idx on public.proposals (opportunity_id);

-- ============ activity (calls, WhatsApp, notes) ============
create table public.activities (
  id bigint generated always as identity primary key,
  org_id uuid not null references public.organizations(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete cascade,
  opportunity_id uuid references public.opportunities(id) on delete set null,
  contact_id uuid references public.contacts(id) on delete set null,
  phone text,
  kind public.activity_kind not null,
  outcome public.activity_outcome not null,
  note text check (note is null or length(note) <= 2000),
  next_action_at timestamptz,
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index activities_client_idx on public.activities (client_id, created_at desc);
create index activities_actor_idx on public.activities (org_id, actor_id, created_at desc);
create index activities_org_date_idx on public.activities using brin (created_at);
create index activities_opp_idx on public.activities (opportunity_id);
create index activities_contact_idx on public.activities (contact_id);

-- ============ meetings ============
create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete cascade,
  opportunity_id uuid references public.opportunities(id) on delete set null,
  contact_id uuid references public.contacts(id) on delete set null,
  sales_id uuid not null references public.profiles(id) on delete restrict,
  booked_by uuid references public.profiles(id) on delete set null,
  slot tstzrange not null,
  kind public.meeting_kind not null default 'in_person',
  location text check (location is null or length(location) <= 500),
  status public.meeting_status not null default 'scheduled',
  outcome_note text check (outcome_note is null or length(outcome_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint meeting_slot_sane check (not isempty(slot) and upper(slot) - lower(slot) between interval '15 minutes' and interval '4 hours'),
  constraint meeting_no_overlap exclude using gist (sales_id with =, slot with &&) where (status = 'scheduled')
);
create index meetings_sales_idx on public.meetings (sales_id, lower(slot));
create index meetings_client_idx on public.meetings (client_id);
create index meetings_org_date_idx on public.meetings (org_id, lower(slot));
create index meetings_booker_idx on public.meetings (booked_by);
create index meetings_opp_idx on public.meetings (opportunity_id);
create index meetings_contact_idx on public.meetings (contact_id);

-- ============ reviews & field-level change log ============
create table public.reviews (
  id bigint generated always as identity primary key,
  org_id uuid not null references public.organizations(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete cascade,
  reviewer_id uuid references public.profiles(id) on delete set null,
  decision public.data_status not null check (decision in ('approved','rejected')),
  reasons text[] not null default '{}',
  note text check (note is null or length(note) <= 2000),
  checklist jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index reviews_client_idx on public.reviews (client_id, created_at desc);
create index reviews_reviewer_idx on public.reviews (org_id, reviewer_id, created_at desc);

create table public.change_log (
  id bigint generated always as identity primary key,
  org_id uuid not null,
  table_name text not null,
  row_id uuid not null,
  client_id uuid,
  actor_id uuid,
  op text not null,
  changes jsonb not null,
  at timestamptz not null default now()
);
create index change_log_client_idx on public.change_log (client_id, at desc);
create index change_log_row_idx on public.change_log (row_id, at desc);
create index change_log_at_idx on public.change_log using brin (at);

-- ============ WhatsApp / message templates ============
create table public.message_templates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  key text not null check (key ~ '^[a-z_]{2,40}$'),
  language public.doc_lang not null,
  title text not null check (length(title) between 2 and 80),
  body text not null check (length(body) between 5 and 1500),
  is_active boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (org_id, key, language)
);
insert into public.message_templates (org_id, key, language, title, body)
select o.id, x.k, x.l::public.doc_lang, x.t, x.b from public.organizations o cross join (values
 ('intro','ar','تعريف','أهلاً أ/ {contact} 👋
معك {rep} من Influence Craft. نساعد العلامات التجارية مثل {brand} في الوصول لعملاء جدد عبر حملات المؤثرين المدروسة.
هل يناسبك اجتماع قصير ١٥ دقيقة هذا الأسبوع نعرض فيه أفكار تناسب {brand}؟'),
 ('intro','en','Intro','Hi {contact} 👋
This is {rep} from Influence Craft. We help brands like {brand} reach new customers through well-planned influencer campaigns.
Would a short 15-minute meeting this week work for you to see ideas tailored to {brand}?'),
 ('followup','ar','متابعة','أهلاً أ/ {contact}، أتابع معك بخصوص رسالتي السابقة عن حملات المؤثرين لـ {brand}. متى يناسبك نتواصل؟'),
 ('followup','en','Follow-up','Hi {contact}, following up on my earlier message about influencer campaigns for {brand}. When is a good time to talk?'),
 ('meeting_confirm','ar','تأكيد اجتماع','تم تأكيد اجتماعنا ✅
📅 {date} الساعة {time}
👤 {sales} من Influence Craft
📍 {location}
نتشرف بلقائك أ/ {contact}.'),
 ('meeting_confirm','en','Meeting confirmation','Our meeting is confirmed ✅
📅 {date} at {time}
👤 {sales} from Influence Craft
📍 {location}
Looking forward to meeting you, {contact}.'),
 ('meeting_reminder','ar','تذكير اجتماع','تذكير لطيف بموعد اجتماعنا غداً {date} الساعة {time} مع {sales}. بانتظارك 🌟'),
 ('meeting_reminder','en','Meeting reminder','A friendly reminder of our meeting tomorrow, {date} at {time}, with {sales}. See you then 🌟')
) x(k,l,t,b);

-- ============ grants & RLS on new tables ============
alter table public.branches enable row level security;
alter table public.contacts enable row level security;
alter table public.contact_phones enable row level security;
alter table public.client_contacts enable row level security;
alter table public.opportunities enable row level security;
alter table public.activities enable row level security;
alter table public.meetings enable row level security;
alter table public.reviews enable row level security;
alter table public.change_log enable row level security;
alter table public.message_templates enable row level security;

revoke all on public.branches, public.contacts, public.contact_phones, public.client_contacts, public.opportunities,
  public.activities, public.meetings, public.reviews, public.change_log, public.message_templates from anon, authenticated;
grant select, insert, update, delete on public.branches, public.contacts, public.contact_phones, public.client_contacts to authenticated;
grant select on public.opportunities, public.activities, public.meetings, public.reviews, public.change_log, public.message_templates to authenticated;
grant update (expected_value, lost_reason, lost_note, stage) on public.opportunities to authenticated;
grant insert, update, delete on public.message_templates to authenticated;

-- brand access: who may read / write a brand
create or replace function private.client_access(p_client uuid, p_write boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.clients c join public.profiles p on p.id = (select auth.uid()) and p.is_active and p.org_id = c.org_id
    where c.id = p_client and c.deleted_at is null and (
      p.role in ('admin','auditor')
      or c.owner_id = p.id
      or c.tele_id = p.id
      or (c.created_by = p.id and (not p_write or c.status in ('draft','rejected')))
    ))
$$;
create or replace function private.contact_access(p_contact uuid, p_write boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.client_contacts cc where cc.contact_id = p_contact and private.client_access(cc.client_id, p_write))
$$;

-- clients: replace the owner-only policies
drop policy if exists cli_select on public.clients;
drop policy if exists cli_insert on public.clients;
drop policy if exists cli_update on public.clients;
create policy cli_select on public.clients for select to authenticated using (
  org_id = (select private.org_id()) and (
    (select private.has_role(array['admin','auditor'])) or owner_id = (select auth.uid()) or tele_id = (select auth.uid()) or created_by = (select auth.uid())));
create policy cli_insert on public.clients for insert to authenticated with check (org_id = (select private.org_id()));
create policy cli_update on public.clients for update to authenticated using (
  org_id = (select private.org_id()) and (
    (select private.has_role(array['admin','auditor'])) or owner_id = (select auth.uid()) or tele_id = (select auth.uid())
    or (created_by = (select auth.uid()) and status in ('draft','rejected'))))
  with check (org_id = (select private.org_id()));

drop policy if exists links_all on public.client_social_links;
create policy links_read  on public.client_social_links for select to authenticated using (private.client_access(client_id, false));
create policy links_write on public.client_social_links for insert to authenticated with check (private.client_access(client_id, true));
create policy links_upd   on public.client_social_links for update to authenticated using (private.client_access(client_id, true)) with check (private.client_access(client_id, true));
create policy links_del   on public.client_social_links for delete to authenticated using (private.client_access(client_id, true));

create policy br_read  on public.branches for select to authenticated using (private.client_access(client_id, false));
create policy br_ins   on public.branches for insert to authenticated with check (private.client_access(client_id, true));
create policy br_upd   on public.branches for update to authenticated using (private.client_access(client_id, true)) with check (private.client_access(client_id, true));
create policy br_del   on public.branches for delete to authenticated using (private.client_access(client_id, true));

create policy cc_read  on public.client_contacts for select to authenticated using (private.client_access(client_id, false));
create policy cc_ins   on public.client_contacts for insert to authenticated with check (private.client_access(client_id, true));
create policy cc_upd   on public.client_contacts for update to authenticated using (private.client_access(client_id, true)) with check (private.client_access(client_id, true));
create policy cc_del   on public.client_contacts for delete to authenticated using (private.client_access(client_id, true));

-- a person is visible to whoever created the record, admins/auditors, and anyone who can see a brand they belong to
create policy ct_read  on public.contacts for select to authenticated using (org_id = (select private.org_id()) and (
  created_by = (select auth.uid()) or (select private.has_role(array['admin','auditor'])) or private.contact_access(id, false)));
create policy ct_ins   on public.contacts for insert to authenticated with check (org_id = (select private.org_id()));
create policy ct_upd   on public.contacts for update to authenticated using (org_id = (select private.org_id()) and (
  (select private.has_role(array['admin','auditor'])) or private.contact_access(id, true)
  or (created_by = (select auth.uid()) and not exists (select 1 from public.client_contacts cc where cc.contact_id = contacts.id))))
  with check (org_id = (select private.org_id()));
create policy ct_del   on public.contacts for delete to authenticated using (org_id = (select private.org_id()) and (
  (select private.is_admin()) or (created_by = (select auth.uid()) and not exists (select 1 from public.client_contacts cc where cc.contact_id = contacts.id))));

create or replace function private.phone_access(p_contact uuid, p_write boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.contacts k where k.id = p_contact and k.org_id = private.org_id() and (
           private.has_role(array['admin','auditor'])
           or (k.created_by = (select auth.uid()) and (not p_write or not exists (select 1 from public.client_contacts cc where cc.contact_id = k.id)))))
      or private.contact_access(p_contact, p_write)
$$;
create policy ph_read  on public.contact_phones for select to authenticated using (private.phone_access(contact_id, false));
create policy ph_ins   on public.contact_phones for insert to authenticated with check (private.phone_access(contact_id, true));
create policy ph_upd   on public.contact_phones for update to authenticated using (private.phone_access(contact_id, true)) with check (private.phone_access(contact_id, true));
create policy ph_del   on public.contact_phones for delete to authenticated using (private.phone_access(contact_id, true));

create policy opp_read on public.opportunities for select to authenticated using (
  org_id = (select private.org_id()) and ((select private.is_admin()) or owner_id = (select auth.uid()) or tele_id = (select auth.uid())));
create policy opp_upd on public.opportunities for update to authenticated using (
  org_id = (select private.org_id()) and ((select private.is_admin()) or owner_id = (select auth.uid())))
  with check (org_id = (select private.org_id()));

create policy act_read on public.activities for select to authenticated using (
  org_id = (select private.org_id()) and ((select private.is_admin()) or actor_id = (select auth.uid()) or private.client_access(client_id, false)));

create policy mt_read on public.meetings for select to authenticated using (
  org_id = (select private.org_id()) and ((select private.is_admin()) or sales_id = (select auth.uid()) or booked_by = (select auth.uid())));

create policy rv_read on public.reviews for select to authenticated using (
  org_id = (select private.org_id()) and ((select private.has_role(array['admin','auditor'])) or private.client_access(client_id, false)));

create policy cl_read on public.change_log for select to authenticated using (
  org_id = (select private.org_id()) and (select private.has_role(array['admin','auditor'])));

create policy tpl_read  on public.message_templates for select to authenticated using (org_id = (select private.org_id()));
create policy tpl_write on public.message_templates for insert to authenticated with check (org_id = (select private.org_id()) and (select private.is_admin()));
create policy tpl_upd   on public.message_templates for update to authenticated using (org_id = (select private.org_id()) and (select private.is_admin())) with check (org_id = (select private.org_id()));
create policy tpl_del   on public.message_templates for delete to authenticated using (org_id = (select private.org_id()) and (select private.is_admin()));

-- quotations / proposals: only sales & admin create commercial documents
drop policy if exists q_insert on public.quotations;
create policy q_insert on public.quotations for insert to authenticated with check (
  org_id = (select private.org_id()) and (select private.has_role(array['admin','sales'])) and (owner_id = (select auth.uid()) or (select private.is_admin())));
drop policy if exists p_insert on public.proposals;
create policy p_insert on public.proposals for insert to authenticated with check (
  org_id = (select private.org_id()) and (select private.has_role(array['admin','sales'])) and (owner_id = (select auth.uid()) or (select private.is_admin())));

-- ============ triggers: org stamping, timestamps, change log ============
create or replace function private.child_org() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n jsonb := to_jsonb(new);
begin
  if tg_table_name = 'quotation_items' then select org_id into new.org_id from public.quotations where id = (n->>'quotation_id')::uuid;
  elsif tg_table_name = 'contact_phones' then select org_id into new.org_id from public.contacts where id = (n->>'contact_id')::uuid;
  else select org_id into new.org_id from public.clients where id = (n->>'client_id')::uuid; end if;
  if new.org_id is null then raise exception 'Parent record not found' using errcode = 'P0002'; end if;
  return new;
end $$;
create trigger trg_child_org before insert on public.branches       for each row execute function private.child_org();
create trigger trg_child_org before insert on public.client_contacts for each row execute function private.child_org();
create trigger trg_child_org before insert on public.contact_phones  for each row execute function private.child_org();

create or replace function private.contact_defaults() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.org_id := coalesce(private.org_id(), new.org_id);
    new.created_by := coalesce(new.created_by, (select auth.uid()));
  end if;
  new.full_name := btrim(new.full_name);
  new.email := nullif(lower(btrim(coalesce(new.email::text, ''))), '');
  if new.whatsapp_consent and (tg_op = 'INSERT' or not old.whatsapp_consent) then new.consent_at := now(); end if;
  if not new.whatsapp_consent then new.consent_at := null; new.consent_source := null; end if;
  return new;
end $$;
create trigger trg_contact_defaults before insert or update on public.contacts for each row execute function private.contact_defaults();

create trigger trg_touch before update on public.branches      for each row execute function private.touch_updated_at();
create trigger trg_touch before update on public.contacts      for each row execute function private.touch_updated_at();
create trigger trg_touch before update on public.opportunities for each row execute function private.touch_updated_at();
create trigger trg_touch before update on public.meetings      for each row execute function private.touch_updated_at();

create or replace function private.log_changes() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end; n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
        d jsonb := '{}'::jsonb; k text; r jsonb := coalesce(n, o);
        skip text[] := array['updated_at','search_text','phone_e164','handle_norm','quality','last_activity_at','created_at'];
begin
  if tg_op = 'UPDATE' then
    for k in select jsonb_object_keys(n) loop
      if not (k = any (skip)) and (n->k) is distinct from (o->k) then d := d || jsonb_build_object(k, jsonb_build_array(o->k, n->k)); end if;
    end loop;
    if d = '{}'::jsonb then return null; end if;
  else
    for k in select jsonb_object_keys(r) loop
      if not (k = any (skip)) and k not in ('id','org_id') and (r->k) <> 'null'::jsonb then d := d || jsonb_build_object(k, r->k); end if;
    end loop;
  end if;
  insert into public.change_log (org_id, table_name, row_id, client_id, actor_id, op, changes)
  values ((r->>'org_id')::uuid, tg_table_name,
          coalesce((r->>'id')::uuid, (r->>'contact_id')::uuid),
          case when tg_table_name = 'clients' then (r->>'id')::uuid else (r->>'client_id')::uuid end,
          (select auth.uid()), lower(tg_op), d);
  return null;
end $$;
create trigger trg_log after insert or update or delete on public.clients         for each row execute function private.log_changes();
create trigger trg_log after insert or update or delete on public.branches        for each row execute function private.log_changes();
create trigger trg_log after insert or update or delete on public.contacts        for each row execute function private.log_changes();
create trigger trg_log after insert or update or delete on public.contact_phones  for each row execute function private.log_changes();
create trigger trg_log after insert or update or delete on public.client_contacts for each row execute function private.log_changes();
create trigger trg_log after insert or update or delete on public.opportunities   for each row execute function private.log_changes();
create trigger trg_log after insert or update or delete on public.meetings        for each row execute function private.log_changes();

-- ============ quality score & readiness ============
-- 100 points: identity 25 · location 15 · reach 20 · people 30 · verification 10
create or replace function private.client_quality(c public.clients) returns smallint
language sql stable security definer set search_path = '' as $$
  select least(100, (
      5
    + case when c.brand_name_ar is not null then 5 else 0 end
    + case when c.industry <> 'other' then 5 else 0 end
    + case when c.sub_industry is not null then 5 else 0 end
    + case when c.cr_number is not null or c.vat_number is not null then 5 else 0 end
    + case when c.city_code is not null then 5 else 0 end
    + case when exists (select 1 from public.branches b where b.client_id = c.id and b.maps_url is not null) then 10 else 0 end
    + case when exists (select 1 from public.client_social_links l where l.client_id = c.id and l.active) then 15 else 0 end
    + case when c.website is not null then 5 else 0 end
    + case when exists (select 1 from public.client_contacts cc join public.contact_phones ph on ph.contact_id = cc.contact_id and ph.is_valid
                        where cc.client_id = c.id and cc.is_decision_maker) then 20 else 0 end
    + case when exists (select 1 from public.client_contacts cc join public.contact_phones ph on ph.contact_id = cc.contact_id and ph.is_valid and ph.is_whatsapp
                        where cc.client_id = c.id) then 5 else 0 end
    + case when exists (select 1 from public.client_contacts cc join public.contacts k on k.id = cc.contact_id
                        where cc.client_id = c.id and k.email is not null) then 5 else 0 end
    + case when c.status = 'approved' and c.reviewed_by is not null then 10 else 0 end
  ))::smallint
$$;

create or replace function private.brand_missing(p_client uuid) returns text[]
language sql stable security definer set search_path = '' as $$
  select array_remove(array[
    case when c.industry = 'other' and c.sub_industry is null then 'industry' end,
    case when c.city_code is null and not exists (select 1 from public.branches b where b.client_id = c.id) then 'city' end,
    case when not exists (select 1 from public.client_social_links l where l.client_id = c.id and l.active) and c.website is null then 'social' end,
    case when not exists (select 1 from public.client_contacts cc join public.contact_phones ph on ph.contact_id = cc.contact_id and ph.is_valid
                          where cc.client_id = c.id and cc.is_decision_maker) then 'decision_maker' end
  ], null)
  from public.clients c where c.id = p_client
$$;

create or replace function private.refresh_client(p_client uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.clients; k public.contacts; ph text; q smallint;
begin
  select * into c from public.clients where id = p_client;
  if not found then return; end if;
  -- keep the brand's copy of its primary contact in sync (lists & search stay one fast query)
  select k2.* into k from public.client_contacts cc join public.contacts k2 on k2.id = cc.contact_id
   where cc.client_id = p_client order by cc.is_primary desc, cc.is_decision_maker desc, cc.created_at limit 1;
  if found then
    select '+' || p.phone_e164 into ph from public.contact_phones p where p.contact_id = k.id and p.is_valid order by p.is_primary desc, p.created_at limit 1;
  end if;
  q := private.client_quality(c);
  if k.id is null then
    -- no linked person yet: never blank the brand's existing contact copy
    update public.clients set quality = q where id = p_client and quality is distinct from q;
    return;
  end if;
  update public.clients set quality = q, contact_name = k.full_name, contact_name_ar = k.full_name_ar,
         phone = ph, email = k.email
   where id = p_client and (quality, contact_name, contact_name_ar, phone, email) is distinct from (q, k.full_name, k.full_name_ar, ph, k.email);
end $$;

create or replace function private.child_refresh() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r jsonb := to_jsonb(coalesce(new, old)); cid uuid;
begin
  if pg_trigger_depth() > 3 then return null; end if;
  if tg_table_name in ('contacts','contact_phones') then
    for cid in select cc.client_id from public.client_contacts cc
               where cc.contact_id = coalesce((r->>'contact_id')::uuid, (r->>'id')::uuid) loop
      perform private.refresh_client(cid);
    end loop;
  else
    perform private.refresh_client((r->>'client_id')::uuid);
  end if;
  return null;
end $$;
create trigger trg_refresh after insert or update or delete on public.branches            for each row execute function private.child_refresh();
create trigger trg_refresh after insert or update or delete on public.client_contacts     for each row execute function private.child_refresh();
create trigger trg_refresh after insert or update or delete on public.contacts            for each row execute function private.child_refresh();
create trigger trg_refresh after insert or update or delete on public.contact_phones      for each row execute function private.child_refresh();
create trigger trg_refresh after insert or update or delete on public.client_social_links for each row execute function private.child_refresh();

create or replace function private.client_quality_self() returns trigger
language plpgsql security definer set search_path = '' as $$
begin new.quality := private.client_quality(new); return new; end $$;
create trigger trg_quality before insert or update on public.clients for each row execute function private.client_quality_self();

-- ============ who gets the next approved lead: the least-loaded active tele-sales ============
create or replace function private.pick_tele(p_org uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select p.id from public.profiles p
  left join public.clients c on c.tele_id = p.id and c.deleted_at is null and c.contact_state in ('new','contacting','reached')
  where p.org_id = p_org and p.is_active and p.role = 'tele_sales'
  group by p.id order by count(c.id), random() limit 1
$$;

-- ============ brand write rules ============
create or replace function private.owned_before_write() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_role public.app_role := private.my_role(); v_svc boolean := private.is_service();
        v_client public.clients; v_opp uuid; n jsonb;
begin
  if tg_table_name in ('quotations','proposals') then
    select * into v_client from public.clients where id = new.client_id;
    if not found or v_client.deleted_at is not null then raise exception 'Client not found' using errcode = 'P0002'; end if;
    if v_client.owner_id is null then raise exception 'no_sales_owner' using errcode = '22023', hint = 'Assign a sales rep to this brand first'; end if;
    new.org_id   := v_client.org_id;
    new.owner_id := v_client.owner_id;
    n := to_jsonb(new);
    -- attach to the brand's open deal (or the quotation's deal, or open a new one)
    if (n->>'opportunity_id') is null then
      if tg_table_name = 'proposals' and (n->>'quotation_id') is not null then
        select opportunity_id into v_opp from public.quotations where id = (n->>'quotation_id')::uuid;
      end if;
      if v_opp is null then select id into v_opp from public.opportunities where client_id = new.client_id and stage not in ('won','lost'); end if;
      if v_opp is null and tg_op = 'INSERT' then
        insert into public.opportunities (org_id, client_id, number, stage, tele_id, owner_id, created_by)
        values (v_client.org_id, v_client.id, private.next_number(v_client.org_id, 'D'), 'proposal', v_client.tele_id, v_client.owner_id, v_uid)
        returning id into v_opp;
      end if;
      new.opportunity_id := v_opp;
    end if;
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

  -- brands
  if tg_op = 'INSERT' then
    new.org_id := coalesce(new.org_id, private.org_id());
    new.created_by := coalesce(new.created_by, v_uid);
    if v_svc then return new; end if;
    case v_role
      when 'data_entry' then new.status := 'draft'; new.owner_id := null; new.tele_id := null;
      when 'tele_sales' then new.status := 'submitted'; new.submitted_at := now(); new.owner_id := null; new.tele_id := v_uid;
      when 'sales'      then new.status := 'approved'; new.approved_at := now(); new.owner_id := v_uid; new.source := coalesce(new.source, 'sales_own');
      when 'auditor'    then new.status := 'approved'; new.approved_at := now(); new.reviewed_by := v_uid; new.reviewed_at := now(); new.owner_id := null;
      when 'admin'      then new.status := 'approved'; new.approved_at := now();
      else raise exception 'Your account cannot add brands' using errcode = '42501';
    end case;
    return new;
  end if;

  if v_svc or v_role = 'admin' or coalesce(current_setting('ic.via_rpc', true), '') = 'on' then return new; end if;
  if new.owner_id is distinct from old.owner_id then raise exception 'Only an admin can reassign a brand' using errcode = '42501'; end if;
  if new.tele_id is distinct from old.tele_id and v_role <> 'auditor' then raise exception 'Only an admin or auditor can reassign tele-sales' using errcode = '42501'; end if;
  return new;
end $$;

-- status machine (direct updates cannot skip review; RPCs below set ic.via_rpc)
create or replace function private.client_status_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status is not distinct from old.status or private.is_service() or coalesce(current_setting('ic.via_rpc', true), '') = 'on' then return new; end if;
  raise exception 'Use submit / review actions to change status' using errcode = '42501';
end $$;
create trigger trg_status_guard before update of status on public.clients for each row execute function private.client_status_guard();

-- ============ duplicate check across the organisation (reveals only the owner's name for brands you cannot see) ============
create or replace function public.brand_check(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_org uuid := private.org_id(); v_uid uuid := (select auth.uid());
  v_id uuid := nullif(p->>'id', '')::uuid; v_out jsonb := '[]'::jsonb; r record; k text; v text; x jsonb; y jsonb; i int; j int;
  v_brand text := lower(btrim(coalesce(p->>'brand_name', '')));
begin
  if v_uid is null or v_org is null then return v_out; end if;
  -- brand identifiers
  for r in select 'cr_number' f, c.id, c.brand_name, private.client_access(c.id, false) vis, coalesce(o.full_name, cb.full_name) who
           from public.clients c left join public.profiles o on o.id = c.owner_id left join public.profiles cb on cb.id = c.created_by
           where c.org_id = v_org and c.deleted_at is null and c.id is distinct from v_id and (
             (nullif(p->>'cr_number','') is not null and c.cr_number = p->>'cr_number'))
           union all
           select 'vat_number', c.id, c.brand_name, private.client_access(c.id, false), coalesce(o.full_name, cb.full_name)
           from public.clients c left join public.profiles o on o.id = c.owner_id left join public.profiles cb on cb.id = c.created_by
           where c.org_id = v_org and c.deleted_at is null and c.id is distinct from v_id and nullif(p->>'vat_number','') is not null and c.vat_number = p->>'vat_number'
           union all
           select 'website', c.id, c.brand_name, private.client_access(c.id, false), coalesce(o.full_name, cb.full_name)
           from public.clients c left join public.profiles o on o.id = c.owner_id left join public.profiles cb on cb.id = c.created_by
           where c.org_id = v_org and c.deleted_at is null and c.id is distinct from v_id and nullif(p->>'website','') is not null
             and c.website = private.norm_handle('website', p->>'website') loop
    v_out := v_out || jsonb_build_object('field', r.f, 'hard', true, 'mine', r.vis, 'owner', r.who, 'id', case when r.vis then r.id end, 'brand', case when r.vis then r.brand_name end);
  end loop;
  for k, v in select key, value from jsonb_each_text(coalesce(p->'social', '{}'::jsonb)) loop
    continue when private.norm_handle(k, v) is null;
    for r in select c.id, c.brand_name, private.client_access(c.id, false) vis, coalesce(o.full_name, cb.full_name) who
             from public.client_social_links l join public.clients c on c.id = l.client_id
             left join public.profiles o on o.id = c.owner_id left join public.profiles cb on cb.id = c.created_by
             where l.org_id = v_org and l.active and l.platform::text = k and l.handle_norm = private.norm_handle(k, v) and c.id is distinct from v_id limit 1 loop
      v_out := v_out || jsonb_build_object('field', k, 'hard', true, 'mine', r.vis, 'owner', r.who, 'id', case when r.vis then r.id end, 'brand', case when r.vis then r.brand_name end);
    end loop;
  end loop;
  -- branches (same Google Maps pin)
  i := 0;
  for x in select * from jsonb_array_elements(coalesce(p->'branches', '[]'::jsonb)) loop
    if nullif(x->>'maps_url', '') is not null then
      for r in select c.id, c.brand_name, private.client_access(c.id, false) vis, coalesce(o.full_name, cb.full_name) who
               from public.branches b join public.clients c on c.id = b.client_id
               left join public.profiles o on o.id = c.owner_id left join public.profiles cb on cb.id = c.created_by
               where b.org_id = v_org and b.maps_url = btrim(x->>'maps_url') and c.deleted_at is null and c.id is distinct from v_id
                 and b.id is distinct from nullif(x->>'id','')::uuid limit 1 loop
        v_out := v_out || jsonb_build_object('field', 'branches.'||i||'.maps_url', 'hard', true, 'mine', r.vis, 'owner', r.who, 'id', case when r.vis then r.id end, 'brand', case when r.vis then r.brand_name end);
      end loop;
    end if;
    i := i + 1;
  end loop;
  -- people: phones and e-mails belong to one person in the whole organisation
  i := 0;
  for x in select * from jsonb_array_elements(coalesce(p->'contacts', '[]'::jsonb)) loop
    if nullif(x->>'email', '') is not null then
      for r in select k2.id, k2.full_name, (select string_agg(c.brand_name, ', ') from public.client_contacts cc join public.clients c on c.id = cc.client_id where cc.contact_id = k2.id) brands,
                      private.contact_access(k2.id, false) vis
               from public.contacts k2 where k2.org_id = v_org and k2.email = lower(btrim(x->>'email'))::extensions.citext
                 and k2.id is distinct from nullif(x->>'id','')::uuid limit 1 loop
        v_out := v_out || jsonb_build_object('field', 'contacts.'||i||'.email', 'hard', true, 'mine', r.vis, 'contact', case when r.vis then r.full_name end, 'brand', case when r.vis then r.brands end, 'contact_id', case when r.vis then r.id end);
      end loop;
    end if;
    j := 0;
    for y in select * from jsonb_array_elements(coalesce(x->'phones', '[]'::jsonb)) loop
      if private.norm_phone(y->>'phone', coalesce(nullif(y->>'country',''), 'SA')) is not null then
        for r in select k2.id, k2.full_name, (select string_agg(c.brand_name, ', ') from public.client_contacts cc join public.clients c on c.id = cc.client_id where cc.contact_id = k2.id) brands,
                        private.contact_access(k2.id, false) vis,
                        (select coalesce(o.full_name, cb.full_name) from public.client_contacts cc join public.clients c on c.id = cc.client_id
                           left join public.profiles o on o.id = c.owner_id left join public.profiles cb on cb.id = c.created_by where cc.contact_id = k2.id limit 1) who
                 from public.contact_phones ph join public.contacts k2 on k2.id = ph.contact_id
                 where ph.org_id = v_org and ph.phone_e164 = private.norm_phone(y->>'phone', coalesce(nullif(y->>'country',''), 'SA'))
                   and k2.id is distinct from nullif(x->>'id','')::uuid limit 1 loop
          v_out := v_out || jsonb_build_object('field', 'contacts.'||i||'.phones.'||j, 'hard', true, 'mine', r.vis, 'owner', r.who,
                   'contact', case when r.vis then r.full_name end, 'brand', case when r.vis then r.brands end, 'contact_id', case when r.vis then r.id end);
        end loop;
      end if;
      j := j + 1;
    end loop;
    i := i + 1;
  end loop;
  -- soft: a very similar brand name already exists
  if length(v_brand) >= 3 then
    for r in select c.id, c.brand_name, private.client_access(c.id, false) vis, coalesce(o.full_name, cb.full_name) who
             from public.clients c left join public.profiles o on o.id = c.owner_id left join public.profiles cb on cb.id = c.created_by
             where c.org_id = v_org and c.deleted_at is null and c.id is distinct from v_id
               and lower(c.brand_name) operator(extensions.%) v_brand and extensions.similarity(lower(c.brand_name), v_brand) >= 0.6
             order by extensions.similarity(lower(c.brand_name), v_brand) desc limit 1 loop
      v_out := v_out || jsonb_build_object('field', 'brand_name', 'hard', false, 'mine', r.vis, 'owner', r.who, 'id', case when r.vis then r.id end, 'brand', case when r.vis then r.brand_name end);
    end loop;
  end if;
  return v_out;
end $$;

-- ============ save a brand with its branches, contacts and phones in ONE transaction ============
create or replace function public.save_brand(p jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid := nullif(p->>'id', '')::uuid; v_row public.clients; v_dups jsonb; k text; v text; x jsonb; y jsonb; i int; j int;
  v_soc jsonb := coalesce(p->'social', '{}'::jsonb); v_br jsonb := coalesce(p->'branches', '[]'::jsonb); v_ct jsonb := coalesce(p->'contacts', '[]'::jsonb);
  v_keep_br uuid[] := '{}'; v_keep_ct uuid[] := '{}'; v_cid uuid; v_bid uuid; v_primary int := 0; v_main int := 0; v_ph_primary int;
begin
  if (select auth.uid()) is null then raise exception 'signed_out' using errcode = '42501'; end if;
  -- ---- field validation (precise keys so the form can point at the exact field) ----
  if length(btrim(coalesce(p->>'brand_name', ''))) < 2 then raise exception 'brand_required' using errcode = '22023'; end if;
  if length(btrim(p->>'brand_name')) > 200 or length(coalesce(p->>'brand_name_ar','')) > 200 then raise exception 'too_long:brand_name' using errcode = '22023'; end if;
  if nullif(p->>'cr_number','') is not null and not private.cr_ok(p->>'cr_number') then raise exception 'invalid:cr_number' using errcode = '22023'; end if;
  if nullif(p->>'vat_number','') is not null and not private.vat_ok(p->>'vat_number') then raise exception 'invalid:vat_number' using errcode = '22023'; end if;
  if nullif(p->>'website','') is not null and not private.own_site_ok(private.norm_handle('website', p->>'website')) then raise exception 'invalid:website' using errcode = '22023'; end if;
  if nullif(p->>'sub_industry','') is not null and not exists (select 1 from public.sub_industries s where s.code = p->>'sub_industry' and s.industry::text = coalesce(nullif(p->>'industry',''),'other')) then
    raise exception 'invalid:sub_industry' using errcode = '22023';
  end if;
  if nullif(p->>'city_code','') is not null and not exists (select 1 from public.cities ci where ci.code = p->>'city_code') then raise exception 'invalid:city_code' using errcode = '22023'; end if;
  for k, v in select key, value from jsonb_each_text(v_soc) loop
    if k not in ('instagram','tiktok','snapchat','x','youtube','other') then raise exception 'invalid:%', k using errcode = '22023'; end if;
    if btrim(coalesce(v, '')) <> '' and not private.handle_ok(k, private.norm_handle(k, v)) then raise exception 'invalid:%', k using errcode = '22023'; end if;
  end loop;
  if jsonb_array_length(v_br) > 50 then raise exception 'too_many:branches' using errcode = '22023'; end if;
  i := 0;
  for x in select * from jsonb_array_elements(v_br) loop
    if not exists (select 1 from public.cities ci where ci.code = x->>'city_code') then raise exception 'invalid:branches.%.city_code', i using errcode = '22023'; end if;
    if nullif(x->>'maps_url','') is not null and not private.maps_ok(btrim(x->>'maps_url')) then raise exception 'invalid:branches.%.maps_url', i using errcode = '22023'; end if;
    if coalesce((x->>'is_main')::boolean, false) then v_main := v_main + 1; end if;
    i := i + 1;
  end loop;
  if v_main > 1 then raise exception 'one_main_branch' using errcode = '22023'; end if;
  if jsonb_array_length(v_ct) > 30 then raise exception 'too_many:contacts' using errcode = '22023'; end if;
  i := 0;
  for x in select * from jsonb_array_elements(v_ct) loop
    if length(btrim(coalesce(x->>'full_name',''))) < 2 then raise exception 'invalid:contacts.%.full_name', i using errcode = '22023'; end if;
    if nullif(btrim(coalesce(x->>'email','')),'') is not null and not private.email_ok(btrim(x->>'email')) then raise exception 'invalid:contacts.%.email', i using errcode = '22023'; end if;
    if coalesce((x->>'whatsapp_consent')::boolean, false) and nullif(x->>'consent_source','') is null then raise exception 'invalid:contacts.%.consent_source', i using errcode = '22023'; end if;
    if nullif(x->>'role','') is not null and not (x->>'role' = any (enum_range(null::public.contact_role)::text[])) then raise exception 'invalid:contacts.%.role', i using errcode = '22023'; end if;
    if coalesce((x->>'is_primary')::boolean, false) then v_primary := v_primary + 1; end if;
    if jsonb_array_length(coalesce(x->'phones','[]'::jsonb)) = 0 then raise exception 'phone_required:contacts.%', i using errcode = '22023'; end if;
    if jsonb_array_length(x->'phones') > 5 then raise exception 'too_many:contacts.%.phones', i using errcode = '22023'; end if;
    j := 0; v_ph_primary := 0;
    for y in select * from jsonb_array_elements(x->'phones') loop
      if not private.phone_ok(private.norm_phone(y->>'phone', coalesce(nullif(y->>'country',''), 'SA'))) then
        raise exception 'invalid:contacts.%.phones.%', i, j using errcode = '22023';
      end if;
      if coalesce((y->>'is_primary')::boolean, false) then v_ph_primary := v_ph_primary + 1; end if;
      j := j + 1;
    end loop;
    if v_ph_primary > 1 then raise exception 'one_primary_phone:contacts.%', i using errcode = '22023'; end if;
    -- the same number twice inside one payload
    if (select count(*) <> count(distinct private.norm_phone(e->>'phone', coalesce(nullif(e->>'country',''), 'SA'))) from jsonb_array_elements(x->'phones') e) then
      raise exception 'duplicate_in_form:contacts.%', i using errcode = '22023';
    end if;
    i := i + 1;
  end loop;
  if v_primary > 1 then raise exception 'one_primary_contact' using errcode = '22023'; end if;
  if (select count(*) <> count(distinct private.norm_phone(ph->>'phone', coalesce(nullif(ph->>'country',''), 'SA')))
        from jsonb_array_elements(v_ct) c2, jsonb_array_elements(c2->'phones') ph) then
    raise exception 'duplicate_in_form:phones' using errcode = '22023';
  end if;

  -- ---- duplicates across the whole organisation ----
  select coalesce(jsonb_agg(e), '[]'::jsonb) into v_dups from jsonb_array_elements(public.brand_check(p - 'brand_name')) e where (e->>'hard')::boolean;
  if jsonb_array_length(v_dups) > 0 then raise exception 'duplicate' using errcode = '23505', detail = v_dups::text; end if;

  -- ---- brand ----
  if v_id is null then
    insert into public.clients (owner_id, brand_name, brand_name_ar, legal_name, cr_number, vat_number, website, industry, sub_industry, country, city, city_code, district, district_ar, source, notes)
    values (nullif(p->>'owner_id','')::uuid, btrim(p->>'brand_name'), nullif(btrim(coalesce(p->>'brand_name_ar','')),''), nullif(btrim(coalesce(p->>'legal_name','')),''),
            nullif(p->>'cr_number',''), nullif(p->>'vat_number',''), private.norm_handle('website', nullif(p->>'website','')),
            coalesce(nullif(p->>'industry',''),'other')::public.industry, nullif(p->>'sub_industry',''), upper(coalesce(nullif(p->>'country',''),'SA')),
            (select ci.name_en from public.cities ci where ci.code = p->>'city_code'), nullif(p->>'city_code',''),
            nullif(btrim(coalesce(p->>'district','')),''), nullif(btrim(coalesce(p->>'district_ar','')),''), nullif(p->>'source',''), nullif(btrim(coalesce(p->>'notes','')),''))
    returning * into v_row;
  else
    update public.clients set
      brand_name = btrim(p->>'brand_name'), brand_name_ar = nullif(btrim(coalesce(p->>'brand_name_ar','')),''), legal_name = nullif(btrim(coalesce(p->>'legal_name','')),''),
      cr_number = nullif(p->>'cr_number',''), vat_number = nullif(p->>'vat_number',''), website = private.norm_handle('website', nullif(p->>'website','')),
      industry = coalesce(nullif(p->>'industry',''),'other')::public.industry, sub_industry = nullif(p->>'sub_industry',''),
      country = upper(coalesce(nullif(p->>'country',''),'SA')), city_code = nullif(p->>'city_code',''), city = (select ci.name_en from public.cities ci where ci.code = p->>'city_code'),
      district = nullif(btrim(coalesce(p->>'district','')),''), district_ar = nullif(btrim(coalesce(p->>'district_ar','')),''),
      source = nullif(p->>'source',''), notes = nullif(btrim(coalesce(p->>'notes','')),'')
    where id = v_id and deleted_at is null
      and (p->>'updated_at' is null or date_trunc('milliseconds', updated_at) = date_trunc('milliseconds', (p->>'updated_at')::timestamptz))
    returning * into v_row;
    if not found then
      if private.client_access(v_id, false) and not private.client_access(v_id, true) then raise exception 'locked' using errcode = '42501'; end if;
      if exists (select 1 from public.clients where id = v_id and deleted_at is null) and private.client_access(v_id, false) then raise exception 'conflict' using errcode = '40001'; end if;
      raise exception 'Client not found' using errcode = 'P0002';
    end if;
    delete from public.client_social_links where client_id = v_id;
  end if;

  insert into public.client_social_links (client_id, platform, handle)
  select v_row.id, key::public.social_platform, private.norm_handle(key, value) from jsonb_each_text(v_soc) where btrim(coalesce(value,'')) <> '';

  -- ---- branches ----
  for x in select * from jsonb_array_elements(v_br) loop
    v_bid := nullif(x->>'id','')::uuid;
    if v_bid is not null and exists (select 1 from public.branches where id = v_bid and client_id = v_row.id) then
      update public.branches set name = nullif(btrim(coalesce(x->>'name','')),''), name_ar = nullif(btrim(coalesce(x->>'name_ar','')),''), city_code = x->>'city_code',
             district = nullif(btrim(coalesce(x->>'district','')),''), district_ar = nullif(btrim(coalesce(x->>'district_ar','')),''),
             maps_url = nullif(btrim(coalesce(x->>'maps_url','')),''), lat = nullif(x->>'lat','')::numeric, lng = nullif(x->>'lng','')::numeric, is_main = false
      where id = v_bid;
    else
      insert into public.branches (client_id, name, name_ar, city_code, district, district_ar, maps_url, lat, lng)
      values (v_row.id, nullif(btrim(coalesce(x->>'name','')),''), nullif(btrim(coalesce(x->>'name_ar','')),''), x->>'city_code', nullif(btrim(coalesce(x->>'district','')),''),
              nullif(btrim(coalesce(x->>'district_ar','')),''), nullif(btrim(coalesce(x->>'maps_url','')),''), nullif(x->>'lat','')::numeric, nullif(x->>'lng','')::numeric)
      returning id into v_bid;
    end if;
    v_keep_br := v_keep_br || v_bid;
    if coalesce((x->>'is_main')::boolean, false) then update public.branches set is_main = true where id = v_bid; end if;
  end loop;
  delete from public.branches where client_id = v_row.id and not (id = any (v_keep_br));
  -- the brand's headline city follows its main (or first) branch
  if v_row.city_code is null then
    update public.clients c set city_code = b.city_code, city = ci.name_en
    from (select city_code from public.branches where client_id = v_row.id order by is_main desc, created_at limit 1) b, public.cities ci
    where c.id = v_row.id and ci.code = b.city_code;
  end if;

  -- ---- contacts & phones ----
  update public.client_contacts set is_primary = false where client_id = v_row.id and is_primary;
  for x in select * from jsonb_array_elements(v_ct) loop
    v_cid := nullif(x->>'id','')::uuid;
    if v_cid is not null and exists (select 1 from public.client_contacts where client_id = v_row.id and contact_id = v_cid) then
      update public.contacts set full_name = btrim(x->>'full_name'), full_name_ar = nullif(btrim(coalesce(x->>'full_name_ar','')),''),
             email = nullif(lower(btrim(coalesce(x->>'email',''))),''), language = coalesce(nullif(x->>'language',''),'ar')::public.doc_lang,
             best_time = coalesce(nullif(x->>'best_time',''),'any'), whatsapp_consent = coalesce((x->>'whatsapp_consent')::boolean, false),
             consent_source = nullif(x->>'consent_source',''), notes = nullif(btrim(coalesce(x->>'notes','')),'')
      where id = v_cid;
      delete from public.contact_phones where contact_id = v_cid;
    else
      insert into public.contacts (full_name, full_name_ar, email, language, best_time, whatsapp_consent, consent_source, notes)
      values (btrim(x->>'full_name'), nullif(btrim(coalesce(x->>'full_name_ar','')),''), nullif(lower(btrim(coalesce(x->>'email',''))),''),
              coalesce(nullif(x->>'language',''),'ar')::public.doc_lang, coalesce(nullif(x->>'best_time',''),'any'),
              coalesce((x->>'whatsapp_consent')::boolean, false), nullif(x->>'consent_source',''), nullif(btrim(coalesce(x->>'notes','')),''))
      returning id into v_cid;
    end if;
    insert into public.contact_phones (contact_id, phone, country, is_whatsapp, is_primary, label)
    select v_cid, btrim(e->>'phone'), upper(coalesce(nullif(e->>'country',''),'SA')), coalesce((e->>'is_whatsapp')::boolean, true),
           coalesce((e->>'is_primary')::boolean, false) or (n = 1 and not exists (select 1 from jsonb_array_elements(x->'phones') z where (z->>'is_primary')::boolean)),
           nullif(e->>'label','')
    from jsonb_array_elements(x->'phones') with ordinality t(e, n);
    insert into public.client_contacts (client_id, contact_id, role, title, is_primary, is_decision_maker)
    values (v_row.id, v_cid, coalesce(nullif(x->>'role',''),'other')::public.contact_role, nullif(btrim(coalesce(x->>'title','')),''),
            coalesce((x->>'is_primary')::boolean, false), coalesce((x->>'is_decision_maker')::boolean, false))
    on conflict (client_id, contact_id) do update set role = excluded.role, title = excluded.title, is_primary = excluded.is_primary, is_decision_maker = excluded.is_decision_maker;
    v_keep_ct := v_keep_ct || v_cid;
  end loop;
  -- first contact becomes primary when none was marked
  if not exists (select 1 from public.client_contacts where client_id = v_row.id and is_primary) and array_length(v_keep_ct, 1) > 0 then
    update public.client_contacts set is_primary = true where client_id = v_row.id and contact_id = v_keep_ct[1];
  end if;
  delete from public.client_contacts where client_id = v_row.id and not (contact_id = any (v_keep_ct));
  delete from public.contacts k2 where k2.org_id = v_row.org_id and k2.created_by = (select auth.uid())
    and not exists (select 1 from public.client_contacts cc where cc.contact_id = k2.id) and not (k2.id = any (v_keep_ct));

  perform private.refresh_client(v_row.id);
  if coalesce((p->>'submit')::boolean, false) then perform public.submit_brand(v_row.id); end if;
  select * into v_row from public.clients where id = v_row.id;
  return jsonb_build_object('id', v_row.id, 'updated_at', v_row.updated_at, 'status', v_row.status, 'quality', v_row.quality);
end $$;

-- ============ review cycle ============
create or replace function public.submit_brand(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.clients; v_missing text[];
begin
  select * into c from public.clients where id = p_id and deleted_at is null and org_id = private.org_id() for update;
  if not found or not private.client_access(p_id, true) then raise exception 'Client not found' using errcode = 'P0002'; end if;
  if c.status not in ('draft','rejected') then raise exception 'not_editable' using errcode = '22023'; end if;
  v_missing := private.brand_missing(p_id);
  if array_length(v_missing, 1) > 0 then raise exception 'not_ready' using errcode = '22023', detail = to_jsonb(v_missing)::text; end if;
  perform set_config('ic.via_rpc', 'on', true);
  update public.clients set status = 'submitted', submitted_at = now(), reject_reasons = '{}' where id = p_id;
  perform set_config('ic.via_rpc', '', true);
  insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta) values (c.org_id, (select auth.uid()), 'client', c.id, 'submitted', jsonb_build_object('brand', c.brand_name));
  return jsonb_build_object('status', 'submitted');
end $$;

create or replace function public.review_brand(p_id uuid, p_decision text, p_reasons text[] default '{}', p_note text default null, p_checklist jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.clients; v_tele uuid; v_missing text[];
begin
  if not private.has_role(array['admin','auditor']) then raise exception 'Only an auditor can review data' using errcode = '42501'; end if;
  select * into c from public.clients where id = p_id and deleted_at is null and org_id = private.org_id() for update;
  if not found then raise exception 'Client not found' using errcode = 'P0002'; end if;
  if c.status <> 'submitted' then raise exception 'not_submitted' using errcode = '22023'; end if;
  if p_decision not in ('approved','rejected') then raise exception 'invalid:decision' using errcode = '22023'; end if;
  if p_decision = 'rejected' and coalesce(array_length(p_reasons, 1), 0) = 0 then raise exception 'reason_required' using errcode = '22023'; end if;
  if p_decision = 'approved' then
    v_missing := private.brand_missing(p_id);
    if array_length(v_missing, 1) > 0 then raise exception 'not_ready' using errcode = '22023', detail = to_jsonb(v_missing)::text; end if;
    v_tele := coalesce(c.tele_id, private.pick_tele(c.org_id));
  end if;
  insert into public.reviews (org_id, client_id, reviewer_id, decision, reasons, note, checklist)
  values (c.org_id, c.id, (select auth.uid()), p_decision::public.data_status, coalesce(p_reasons, '{}'), nullif(btrim(coalesce(p_note,'')),''), coalesce(p_checklist, '{}'::jsonb));
  perform set_config('ic.via_rpc', 'on', true);
  update public.clients set status = p_decision::public.data_status, reviewed_by = (select auth.uid()), reviewed_at = now(),
         review_note = nullif(btrim(coalesce(p_note,'')),''), reject_reasons = case when p_decision = 'rejected' then coalesce(p_reasons,'{}') else '{}' end,
         approved_at = case when p_decision = 'approved' then now() else approved_at end,
         tele_id = case when p_decision = 'approved' then v_tele else tele_id end,
         contact_state = case when p_decision = 'approved' then 'new' else contact_state end
  where id = p_id;
  perform set_config('ic.via_rpc', '', true);
  perform private.refresh_client(p_id);
  insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
  values (c.org_id, (select auth.uid()), 'client', c.id, p_decision, jsonb_build_object('brand', c.brand_name, 'reasons', p_reasons, 'tele', v_tele));
  return jsonb_build_object('status', p_decision, 'tele_id', v_tele);
end $$;

-- admin: assign tele-sales and/or sales owner to many brands at once
create or replace function public.assign_brands(p_ids uuid[], p_tele uuid default null, p_owner uuid default null) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if not private.is_admin() then raise exception 'Only an admin can assign' using errcode = '42501'; end if;
  if p_tele is not null and not exists (select 1 from public.profiles where id = p_tele and org_id = private.org_id() and is_active and role = 'tele_sales') then raise exception 'invalid:tele' using errcode = '22023'; end if;
  if p_owner is not null and not exists (select 1 from public.profiles where id = p_owner and org_id = private.org_id() and is_active and role in ('sales','admin')) then raise exception 'invalid:owner' using errcode = '22023'; end if;
  update public.clients set tele_id = coalesce(p_tele, tele_id), owner_id = coalesce(p_owner, owner_id)
  where id = any (p_ids) and org_id = private.org_id() and deleted_at is null and status = 'approved';
  get diagnostics n = row_count;
  return n;
end $$;

-- ============ tele-sales: log a call / WhatsApp / note ============
create or replace function public.log_activity(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.clients; v_out public.activity_outcome; v_kind public.activity_kind; v_opp uuid; v_state public.contact_state; v_next timestamptz; v_id bigint; v_max int := 5;
begin
  select * into c from public.clients where id = (p->>'client_id')::uuid and deleted_at is null and org_id = private.org_id() for update;
  if not found or not private.client_access(c.id, true) then raise exception 'Client not found' using errcode = 'P0002'; end if;
  if c.status <> 'approved' then raise exception 'not_approved' using errcode = '22023'; end if;
  if not private.has_role(array['admin','tele_sales','sales']) then raise exception 'Not allowed' using errcode = '42501'; end if;
  v_kind := (p->>'kind')::public.activity_kind; v_out := (p->>'outcome')::public.activity_outcome;
  v_next := nullif(p->>'next_action_at','')::timestamptz;
  if v_out = 'call_back' and v_next is null then raise exception 'next_action_required' using errcode = '22023'; end if;
  if v_next is not null and v_next < now() - interval '5 minutes' then raise exception 'invalid:next_action_at' using errcode = '22023'; end if;
  if nullif(p->>'contact_id','') is not null and not exists (select 1 from public.client_contacts where client_id = c.id and contact_id = (p->>'contact_id')::uuid) then
    raise exception 'invalid:contact_id' using errcode = '22023';
  end if;
  if c.contact_state = 'do_not_contact' and v_kind in ('call','whatsapp') then raise exception 'do_not_contact' using errcode = '22023'; end if;

  select id into v_opp from public.opportunities where client_id = c.id and stage not in ('won','lost');
  if v_opp is null and v_kind in ('call','whatsapp') then
    insert into public.opportunities (org_id, client_id, number, stage, tele_id, owner_id, created_by)
    values (c.org_id, c.id, private.next_number(c.org_id, 'D'), 'contacting', c.tele_id, c.owner_id, (select auth.uid())) returning id into v_opp;
  end if;

  insert into public.activities (org_id, client_id, opportunity_id, contact_id, phone, kind, outcome, note, next_action_at, actor_id)
  values (c.org_id, c.id, v_opp, nullif(p->>'contact_id','')::uuid, nullif(p->>'phone',''), v_kind, v_out, nullif(btrim(coalesce(p->>'note','')),''), v_next, (select auth.uid()))
  returning id into v_id;

  if v_out = 'wrong_number' and nullif(p->>'phone','') is not null then
    update public.contact_phones set is_valid = false where org_id = c.org_id and phone_e164 = private.norm_phone(p->>'phone', 'AUTO');
  end if;

  v_state := (case
    when v_out in ('not_interested') then 'not_interested'
    when v_out in ('interested','replied','call_back') then 'reached'
    when v_out = 'meeting_booked' then 'meeting_booked'
    when v_out in ('no_answer','busy','wrong_number','message_sent') and c.contact_state in ('new','contacting') then
      case when c.attempts + 1 >= v_max and v_out <> 'message_sent' then 'unreachable' else 'contacting' end
    else c.contact_state::text end)::public.contact_state;
  if coalesce((p->>'do_not_contact')::boolean, false) then v_state := 'do_not_contact'; end if;

  update public.clients set
    attempts = attempts + case when v_kind in ('call','whatsapp') then 1 else 0 end,
    last_contacted_at = case when v_kind in ('call','whatsapp') then now() else last_contacted_at end,
    next_action_at = coalesce(v_next, case when v_state in ('contacting') then now() + interval '1 day' else null end),
    recycle_at = case when v_state in ('unreachable','not_interested') then now() + interval '60 days' else null end,
    contact_state = v_state, last_activity_at = now()
  where id = c.id;
  if v_state = 'not_interested' and v_opp is not null then
    update public.opportunities set stage = 'lost', lost_reason = coalesce(nullif(p->>'lost_reason',''), 'not_fit'), closed_at = now() where id = v_opp and stage in ('new','contacting');
  elsif v_opp is not null then
    update public.opportunities set stage = 'contacting' where id = v_opp and stage = 'new';
  end if;
  return jsonb_build_object('id', v_id, 'contact_state', v_state, 'opportunity_id', v_opp);
end $$;

-- ============ meetings ============
create or replace function public.sales_availability(p_from timestamptz, p_to timestamptz) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.full_name, 'name_ar', p.full_name_ar,
           'busy', (select coalesce(jsonb_agg(jsonb_build_array(lower(m.slot), upper(m.slot)) order by lower(m.slot)), '[]'::jsonb)
                    from public.meetings m where m.sales_id = p.id and m.status = 'scheduled' and m.slot && tstzrange(p_from, p_to)),
           'week_load', (select count(*) from public.meetings m where m.sales_id = p.id and m.status = 'scheduled'
                           and lower(m.slot) >= date_trunc('week', p_from) and lower(m.slot) < date_trunc('week', p_from) + interval '7 days'))
         order by p.full_name), '[]'::jsonb)
  from public.profiles p
  where p.org_id = private.org_id() and p.is_active and p.role in ('sales') and private.has_role(array['admin','tele_sales','sales','auditor'])
    and p_to > p_from and p_to - p_from <= interval '31 days'
$$;

create or replace function public.book_meeting(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.clients; v_sales uuid := nullif(p->>'sales_id','')::uuid; v_start timestamptz := (p->>'starts_at')::timestamptz;
        v_min int := coalesce(nullif(p->>'minutes','')::int, 45); v_slot tstzrange; v_opp uuid; v_mid uuid; v_kind public.meeting_kind := coalesce(nullif(p->>'kind',''),'in_person')::public.meeting_kind;
begin
  if not private.has_role(array['admin','tele_sales','sales']) then raise exception 'Not allowed' using errcode = '42501'; end if;
  select * into c from public.clients where id = (p->>'client_id')::uuid and deleted_at is null and org_id = private.org_id() for update;
  if not found or not private.client_access(c.id, true) then raise exception 'Client not found' using errcode = 'P0002'; end if;
  if c.status <> 'approved' then raise exception 'not_approved' using errcode = '22023'; end if;
  if v_start is null or v_start < now() + interval '30 minutes' then raise exception 'invalid:starts_at' using errcode = '22023'; end if;
  if v_start > now() + interval '90 days' then raise exception 'invalid:starts_at' using errcode = '22023'; end if;
  if v_min not between 15 and 240 then raise exception 'invalid:minutes' using errcode = '22023'; end if;
  if v_kind = 'online' and coalesce(p->>'location','') !~* '^https://' then raise exception 'invalid:location' using errcode = '22023'; end if;
  if nullif(p->>'contact_id','') is not null and not exists (select 1 from public.client_contacts where client_id = c.id and contact_id = (p->>'contact_id')::uuid) then
    raise exception 'invalid:contact_id' using errcode = '22023';
  end if;
  v_slot := tstzrange(v_start, v_start + make_interval(mins => v_min), '[)');
  -- returning brand keeps its sales rep; otherwise the chosen one, otherwise the least-loaded free rep that week
  v_sales := coalesce(v_sales, c.owner_id, (
    select p2.id from public.profiles p2
    where p2.org_id = c.org_id and p2.is_active and p2.role = 'sales'
      and not exists (select 1 from public.meetings m where m.sales_id = p2.id and m.status = 'scheduled' and m.slot && v_slot)
    order by (select count(*) from public.meetings m where m.sales_id = p2.id and m.status = 'scheduled'
                and lower(m.slot) >= date_trunc('week', v_start) and lower(m.slot) < date_trunc('week', v_start) + interval '7 days'), random()
    limit 1));
  if v_sales is null then raise exception 'no_sales_available' using errcode = '22023'; end if;
  if not exists (select 1 from public.profiles where id = v_sales and org_id = c.org_id and is_active and role in ('sales','admin')) then raise exception 'invalid:sales_id' using errcode = '22023'; end if;

  select id into v_opp from public.opportunities where client_id = c.id and stage not in ('won','lost');
  if v_opp is null then
    insert into public.opportunities (org_id, client_id, number, stage, tele_id, owner_id, created_by)
    values (c.org_id, c.id, private.next_number(c.org_id, 'D'), 'meeting_booked', c.tele_id, v_sales, (select auth.uid())) returning id into v_opp;
  else
    update public.opportunities set stage = case when stage in ('new','contacting') then 'meeting_booked' else stage end, owner_id = v_sales where id = v_opp;
  end if;

  begin
    insert into public.meetings (org_id, client_id, opportunity_id, contact_id, sales_id, booked_by, slot, kind, location)
    values (c.org_id, c.id, v_opp, nullif(p->>'contact_id','')::uuid, v_sales, (select auth.uid()), v_slot, v_kind, nullif(btrim(coalesce(p->>'location','')),''))
    returning id into v_mid;
  exception when exclusion_violation then
    raise exception 'slot_taken' using errcode = '23P01';
  end;

  if c.owner_id is distinct from v_sales then
    perform set_config('ic.via_rpc', 'on', true);
    update public.clients set owner_id = v_sales where id = c.id;
    perform set_config('ic.via_rpc', '', true);
  end if;
  update public.clients set contact_state = 'meeting_booked', next_action_at = null, last_activity_at = now() where id = c.id;
  insert into public.activities (org_id, client_id, opportunity_id, contact_id, kind, outcome, note, actor_id)
  values (c.org_id, c.id, v_opp, nullif(p->>'contact_id','')::uuid, 'meeting', 'meeting_booked', nullif(btrim(coalesce(p->>'note','')),''), (select auth.uid()));
  return jsonb_build_object('id', v_mid, 'sales_id', v_sales, 'opportunity_id', v_opp);
end $$;

create or replace function public.update_meeting(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare m public.meetings; v_status public.meeting_status := (p->>'status')::public.meeting_status; v_new uuid;
begin
  select * into m from public.meetings where id = (p->>'id')::uuid and org_id = private.org_id() for update;
  if not found or not (private.is_admin() or m.sales_id = (select auth.uid()) or m.booked_by = (select auth.uid())) then raise exception 'Meeting not found' using errcode = 'P0002'; end if;
  if m.status <> 'scheduled' then raise exception 'meeting_closed' using errcode = '22023'; end if;
  if v_status in ('done','no_show') and lower(m.slot) > now() + interval '15 minutes' then raise exception 'meeting_in_future' using errcode = '22023'; end if;
  if v_status = 'done' and length(btrim(coalesce(p->>'note',''))) < 10 then raise exception 'outcome_required' using errcode = '22023'; end if;
  update public.meetings set status = v_status, outcome_note = nullif(btrim(coalesce(p->>'note','')),'') where id = m.id;
  insert into public.activities (org_id, client_id, opportunity_id, contact_id, kind, outcome, note, actor_id)
  values (m.org_id, m.client_id, m.opportunity_id, m.contact_id, 'meeting',
          (case v_status when 'done' then 'meeting_done' when 'no_show' then 'no_show' else 'other' end)::public.activity_outcome, nullif(btrim(coalesce(p->>'note','')),''), (select auth.uid()));
  if v_status = 'done' then
    update public.opportunities set stage = 'meeting_done' where id = m.opportunity_id and stage in ('new','contacting','meeting_booked');
    update public.clients set contact_state = 'reached' where id = m.client_id;
  elsif v_status in ('no_show','cancelled') then
    update public.clients set contact_state = 'reached', next_action_at = now() + interval '1 day' where id = m.client_id and contact_state = 'meeting_booked';
  end if;
  if v_status = 'rescheduled' and nullif(p->>'starts_at','') is not null then
    select (public.book_meeting(jsonb_build_object('client_id', m.client_id, 'sales_id', m.sales_id, 'contact_id', m.contact_id, 'starts_at', p->>'starts_at',
            'minutes', extract(epoch from upper(m.slot) - lower(m.slot))::int / 60, 'kind', m.kind, 'location', m.location, 'note', 'rescheduled'))->>'id')::uuid into v_new;
  end if;
  return jsonb_build_object('status', v_status, 'new_id', v_new);
end $$;

-- deals follow their documents
create or replace function private.doc_after_write() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_entity text := case tg_table_name when 'quotations' then 'quotation' when 'proposals' then 'proposal' else 'client' end; n jsonb := to_jsonb(new); o jsonb;
begin
  if tg_op = 'UPDATE' then o := to_jsonb(old); end if;
  if tg_op = 'INSERT' then
    insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
    values (new.org_id, (select auth.uid()), v_entity, new.id, 'created',
            case when v_entity = 'client' then jsonb_build_object('brand', n->>'brand_name') else jsonb_build_object('number', n->>'number') end);
  elsif v_entity = 'client' then
    if (n->>'stage') is distinct from (o->>'stage') or (n->>'owner_id') is distinct from (o->>'owner_id') or (n->>'deleted_at') is distinct from (o->>'deleted_at') then
      insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
      values (new.org_id, (select auth.uid()), 'client', new.id,
              case when (n->>'deleted_at') is not null and (o->>'deleted_at') is null then 'deleted' when (n->>'owner_id') is distinct from (o->>'owner_id') then 'reassigned' else 'stage_changed' end,
              jsonb_build_object('from', o->>'stage', 'to', n->>'stage', 'owner_from', o->>'owner_id', 'owner_to', n->>'owner_id'));
    end if;
  elsif (n->>'status') is distinct from (o->>'status') then
    insert into public.activity_log (org_id, actor_id, entity, entity_id, action, meta)
    values (new.org_id, (select auth.uid()), v_entity, new.id, 'status_changed', jsonb_build_object('number', n->>'number', 'from', o->>'status', 'to', n->>'status'));
  end if;

  if v_entity in ('quotation','proposal') then
    update public.clients c set last_activity_at = now(),
      stage = case
        when v_entity = 'quotation' and (n->>'status') = 'accepted' then 'won'::public.client_stage
        when (n->>'status') = 'sent' and (tg_op = 'INSERT' or (o->>'status') is distinct from 'sent') and c.stage in ('lead','won','lost') then 'proposal'::public.client_stage
        else c.stage end
    where c.id = new.client_id;
    if (n->>'opportunity_id') is not null then
      update public.opportunities set
        stage = case
          when v_entity = 'quotation' and (n->>'status') = 'accepted' then 'won'
          when (n->>'status') = 'sent' and stage in ('new','contacting','meeting_booked','meeting_done') then 'proposal'
          else stage end,
        closed_at = case when v_entity = 'quotation' and (n->>'status') = 'accepted' then now() else closed_at end,
        expected_value = case when v_entity = 'quotation' and (n->>'status') in ('sent','accepted') then (n->>'total')::numeric else expected_value end
      where id = (n->>'opportunity_id')::uuid and stage not in ('won','lost');
    end if;
  end if;
  return null;
end $$;

-- save_client / client_check stay for one release so the currently deployed front-end keeps working; dropped in 015

revoke all on function public.brand_check(jsonb), public.save_brand(jsonb), public.submit_brand(uuid), public.review_brand(uuid, text, text[], text, jsonb),
  public.assign_brands(uuid[], uuid, uuid), public.log_activity(jsonb), public.sales_availability(timestamptz, timestamptz),
  public.book_meeting(jsonb), public.update_meeting(jsonb) from public, anon;
grant execute on function public.brand_check(jsonb), public.save_brand(jsonb), public.submit_brand(uuid), public.review_brand(uuid, text, text[], text, jsonb),
  public.assign_brands(uuid[], uuid, uuid), public.log_activity(jsonb), public.sales_availability(timestamptz, timestamptz),
  public.book_meeting(jsonb), public.update_meeting(jsonb) to authenticated;

-- ============ move existing data into the new structure ============
do $$
declare c record; v_ct uuid; v_opp uuid;
begin
  perform set_config('ic.via_rpc', 'on', true);
  update public.clients set status = 'approved', approved_at = coalesce(approved_at, created_at),
    contact_state = case stage when 'lead' then 'new' when 'lost' then 'not_interested' else 'meeting_booked' end::public.contact_state,
    city_code = coalesce(city_code, case when clients.city ~* '(online|store online|متجر|اونلاين|أونلاين)' then 'online' end,
                         (select ci.code from public.cities ci where lower(ci.name_en) = lower(btrim(clients.city)) or ci.name_ar = btrim(clients.city) limit 1)),
    source = coalesce(source, 'sales_own');
  for c in select * from public.clients where deleted_at is null loop
    if c.contact_name is not null and c.phone is not null and not exists (select 1 from public.client_contacts where client_id = c.id) then
      insert into public.contacts (org_id, full_name, full_name_ar, email, created_by, created_at)
      values (c.org_id, case when length(btrim(c.contact_name)) >= 2 then btrim(c.contact_name) else btrim(c.contact_name) || ' —' end, c.contact_name_ar, c.email, c.created_by, c.created_at)
      returning id into v_ct;
      insert into public.contact_phones (org_id, contact_id, phone, country, is_whatsapp, is_primary)
      values (c.org_id, v_ct, c.phone, c.country, true, true);
      insert into public.client_contacts (org_id, client_id, contact_id, role, is_primary, is_decision_maker)
      values (c.org_id, c.id, v_ct, 'owner', true, true);
    end if;
    if exists (select 1 from public.quotations where client_id = c.id) or exists (select 1 from public.proposals where client_id = c.id) then
      insert into public.opportunities (org_id, client_id, number, stage, owner_id, created_by, opened_at, closed_at, expected_value, lost_reason)
      values (c.org_id, c.id, private.next_number(c.org_id, 'D'),
              case c.stage when 'won' then 'won' when 'lost' then 'lost' when 'negotiation' then 'negotiation' else 'proposal' end::public.deal_stage,
              c.owner_id, c.created_by, c.created_at, case when c.stage in ('won','lost') then now() end,
              (select max(total) from public.quotations where client_id = c.id and status in ('sent','accepted')),
              case when c.stage = 'lost' then 'other' end)
      returning id into v_opp;
      update public.quotations set opportunity_id = v_opp where client_id = c.id and opportunity_id is null;
      update public.proposals set opportunity_id = v_opp where client_id = c.id and opportunity_id is null;
    end if;
    perform private.refresh_client(c.id);
  end loop;
  -- websites move from social links to the brand (only real own domains; link-in-bio pages go to notes)
  update public.clients cl set website = l.handle_norm
    from public.client_social_links l where l.client_id = cl.id and l.platform = 'website' and private.own_site_ok(l.handle_norm)
      and not exists (select 1 from public.clients c2 where c2.org_id = cl.org_id and c2.website = l.handle_norm and c2.id <> cl.id);
  update public.clients cl set notes = concat_ws(E'\n', nullif(cl.notes, ''), 'Link: ' || l.handle)
    from public.client_social_links l where l.client_id = cl.id and l.platform = 'website' and (cl.website is null or cl.website <> l.handle_norm);
  delete from public.client_social_links where platform = 'website';
  perform private.refresh_client(id) from public.clients;
  perform set_config('ic.via_rpc', '', true);
end $$;
