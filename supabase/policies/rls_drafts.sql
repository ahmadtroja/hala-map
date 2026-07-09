-- Wain / وين — Row Level Security policy DRAFTS.
-- Not applied automatically. Review with the privacy notes (PRIVACY_NOTES.md)
-- before enabling on a live project. Assumes Supabase auth (auth.uid()).

-- Principles:
--  * Check-ins are readable ONLY by their owner. Public surfaces get
--    aggregates through views/RPCs, never raw rows.
--  * Reports are publicly readable only after moderation approval, and the
--    reporter identity is not exposed through the public view.
--  * Scores/venues are public read; writes are service-role only.

alter table users enable row level security;
create policy users_read_self on users
  for select using (auth.uid() = id);
create policy users_update_self on users
  for update using (auth.uid() = id);

alter table venues enable row level security;
create policy venues_public_read on venues
  for select using (true);
-- writes via service role (admin dashboard) only: no insert/update policy for anon.

alter table venue_live_reports enable row level security;
create policy reports_insert_own on venue_live_reports
  for insert with check (auth.uid() = user_id);
create policy reports_read_own on venue_live_reports
  for select using (auth.uid() = user_id);
-- Public consumption goes through a view that hides user_id and pending/removed rows:
--   create view public_venue_reports as
--     select id, venue_id, crowd_level, queue_level, parking_level, vibe_level,
--            worth_it, note, created_at
--     from venue_live_reports
--     where moderation_status = 'approved' and visibility = 'public';

alter table checkins enable row level security;
create policy checkins_insert_own on checkins
  for insert with check (auth.uid() = user_id);
create policy checkins_read_own on checkins
  for select using (auth.uid() = user_id);
-- NO public select policy on raw checkins — aggregates only, via an RPC that
-- enforces the MIN_PUBLIC_SIGNAL_COUNT (3) threshold:
--   create function venue_checkin_aggregate(v uuid) returns integer
--   security definer ... (returns null when count < 3, coarse buckets past 10);

alter table venue_live_scores enable row level security;
create policy scores_public_read on venue_live_scores
  for select using (true); -- rows already contain only aggregate, suppressed data

alter table passport_campaigns enable row level security;
create policy campaigns_public_read on passport_campaigns
  for select using (status in ('active','ended'));

alter table passport_stops enable row level security;
create policy stops_public_read on passport_stops for select using (true);

alter table passport_progress enable row level security;
create policy progress_own on passport_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table passport_stamps enable row level security;
create policy stamps_read_own on passport_stamps
  for select using (auth.uid() = user_id);
create policy stamps_insert_own on passport_stamps
  for insert with check (auth.uid() = user_id);
-- Stamp validity (join/expiry/duplicate/check-in) is enforced by an RPC or
-- edge function; the unique(stop_id, user_id) constraint backstops duplicates.

alter table plans enable row level security;
create policy plans_creator_all on plans
  for all using (auth.uid() = creator_id) with check (auth.uid() = creator_id);
-- Invitees access a plan via share_token through an RPC (get_plan_by_token)
-- so tokens are not enumerable via select.

alter table plan_options enable row level security;
create policy plan_options_read on plan_options for select using (true);

alter table plan_votes enable row level security;
create policy plan_votes_insert_own on plan_votes
  for insert with check (auth.uid() = user_id);
create policy plan_votes_read on plan_votes for select using (true); -- counts only in UI

alter table plan_rsvps enable row level security;
create policy plan_rsvps_own on plan_rsvps
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table rewards enable row level security;
create policy rewards_public_read on rewards for select using (status = 'active');

alter table moderation_flags enable row level security;
create policy flags_insert_any_auth on moderation_flags
  for insert with check (auth.uid() is not null);
-- Reading/resolving flags: service role only (admin dashboard).

alter table analytics_events enable row level security;
create policy analytics_insert_own on analytics_events
  for insert with check (auth.uid() = user_id or user_id is null);
-- Reading analytics: service role only.
