-- Wain / وين — initial schema (MVP)
-- PostGIS-compatible: lat/lng numeric columns now, geography column ready.
-- Apply with supabase CLI (`supabase db push`) or psql. See supabase/README.md.

create extension if not exists pgcrypto;
-- PostGIS is optional locally; the location column is nullable so the schema
-- applies even without the extension. Uncomment when available:
-- create extension if not exists postgis;

-- ---------- users ----------
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  avatar_url text,
  city text not null default 'riyadh',
  language text not null default 'ar' check (language in ('ar','en')),
  privacy_mode text not null default 'private' check (privacy_mode in ('private','public')),
  scout_score integer not null default 0 check (scout_score between 0 and 100),
  interests text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- ---------- venues ----------
create table if not exists venues (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null,
  name_en text not null,
  category text not null,
  description_ar text not null default '',
  description_en text not null default '',
  city text not null default 'riyadh',
  district text not null,
  latitude double precision not null,
  longitude double precision not null,
  -- PostGIS column (nullable until the extension is enabled):
  -- location geography(point, 4326),
  price_level smallint not null default 2 check (price_level between 1 and 4),
  family_friendly boolean not null default true,
  indoor_outdoor text not null default 'indoor' check (indoor_outdoor in ('indoor','outdoor','mixed')),
  booking_url text,
  opening_hours text,
  reservation_needed boolean not null default false,
  is_demo boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists venues_city_idx on venues (city);
create index if not exists venues_category_idx on venues (category);
-- With PostGIS enabled:
-- create index if not exists venues_location_idx on venues using gist (location);

-- ---------- venue_live_reports ----------
create table if not exists venue_live_reports (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references venues(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  crowd_level text not null check (crowd_level in ('quiet','moderate','busy','packed')),
  queue_level text not null check (queue_level in ('none','short','medium','long')),
  parking_level text not null check (parking_level in ('easy','moderate','hard')),
  vibe_level smallint not null check (vibe_level between 1 and 5),
  worth_it boolean not null,
  note text,
  photo_url text,
  visibility text not null default 'public' check (visibility in ('private','public')),
  reporter_scout_score integer not null default 0,
  moderation_status text not null default 'pending' check (moderation_status in ('pending','approved','removed')),
  created_at timestamptz not null default now()
);
create index if not exists reports_venue_time_idx on venue_live_reports (venue_id, created_at desc);

-- ---------- venue_status_updates (venue-confirmed) ----------
create table if not exists venue_status_updates (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references venues(id) on delete cascade,
  status text not null check (status in ('quiet','good_vibe','busy','packed','not_worth_it','unknown')),
  message_ar text,
  message_en text,
  created_at timestamptz not null default now()
);

-- ---------- venue_live_scores (materialized by a worker/cron post-MVP) ----------
create table if not exists venue_live_scores (
  venue_id uuid primary key references venues(id) on delete cascade,
  crowd_score numeric not null default 0,
  vibe_score numeric not null default 0,
  queue_score numeric not null default 0,
  parking_score numeric not null default 0,
  worth_now_score numeric not null default 0,
  confidence numeric not null default 0,
  signal_count integer not null default 0,
  status text not null default 'unknown',
  public_status text not null default 'unknown',
  suppressed boolean not null default false,
  last_updated_at timestamptz
);

-- ---------- checkins ----------
create table if not exists checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  venue_id uuid not null references venues(id) on delete cascade,
  visibility text not null default 'private' check (visibility in ('private','public')),
  source text not null default 'manual' check (source in ('manual','gps','qr','venue_code')),
  created_at timestamptz not null default now()
);
create index if not exists checkins_venue_time_idx on checkins (venue_id, created_at desc);
create index if not exists checkins_user_idx on checkins (user_id, created_at desc);

-- ---------- passport ----------
create table if not exists passport_campaigns (
  id uuid primary key default gen_random_uuid(),
  title_ar text not null,
  title_en text not null,
  description_ar text not null default '',
  description_en text not null default '',
  type text not null default 'mixed',
  city text not null default 'riyadh',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'draft' check (status in ('draft','active','ended','archived')),
  reward_description_ar text not null default '',
  reward_description_en text not null default '',
  required_stops integer not null default 0,
  is_demo boolean not null default true
);

create table if not exists passport_stops (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references passport_campaigns(id) on delete cascade,
  venue_id uuid not null references venues(id) on delete cascade,
  stamp_name_ar text not null,
  stamp_name_en text not null,
  sort_order integer not null default 0
);
create index if not exists stops_campaign_idx on passport_stops (campaign_id, sort_order);

create table if not exists passport_progress (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references passport_campaigns(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (campaign_id, user_id)
);

create table if not exists passport_stamps (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references passport_campaigns(id) on delete cascade,
  stop_id uuid not null references passport_stops(id) on delete cascade,
  venue_id uuid not null references venues(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  checkin_id uuid references checkins(id) on delete set null,
  verification_method text not null check (verification_method in ('gps_proximity','qr_code','venue_code','admin_manual')),
  created_at timestamptz not null default now(),
  unique (stop_id, user_id) -- no duplicate stamp per stop
);

-- ---------- plans (friend voting) ----------
create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references users(id) on delete cascade,
  title text not null,
  city text not null default 'riyadh',
  selected_venue_id uuid references venues(id),
  planned_for timestamptz,
  notes text,
  share_token text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists plan_options (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references plans(id) on delete cascade,
  venue_id uuid not null references venues(id) on delete cascade,
  unique (plan_id, venue_id)
);

create table if not exists plan_votes (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references plans(id) on delete cascade,
  venue_id uuid not null references venues(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (plan_id, user_id) -- one vote per user per plan
);

create table if not exists plan_rsvps (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references plans(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  status text not null default 'maybe' check (status in ('in','out','maybe')),
  created_at timestamptz not null default now(),
  unique (plan_id, user_id)
);

-- ---------- rewards (placeholder) ----------
create table if not exists rewards (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references passport_campaigns(id) on delete cascade,
  title_ar text not null,
  title_en text not null,
  description_ar text not null default '',
  description_en text not null default '',
  redemption_type text not null default 'placeholder',
  status text not null default 'draft' check (status in ('draft','active','ended'))
);

-- ---------- moderation ----------
create table if not exists moderation_flags (
  id uuid primary key default gen_random_uuid(),
  content_type text not null check (content_type in ('report_note','report_photo','venue','user','plan')),
  content_id text not null,
  reason text not null,
  reporter_id uuid references users(id) on delete set null,
  status text not null default 'pending' check (status in ('pending','approved','removed')),
  created_at timestamptz not null default now()
);

-- ---------- analytics ----------
create table if not exists analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  event_name text not null,
  properties jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists analytics_name_time_idx on analytics_events (event_name, created_at desc);
