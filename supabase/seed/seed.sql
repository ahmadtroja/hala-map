-- Wain / وين — DEMO seed (SQL mirror of packages/shared/src/seed).
-- All rows are is_demo = true. Names are generic archetypes; no real business
-- is claimed and no residential locations are included.
-- The canonical seed lives in TypeScript (packages/shared/src/seed) and is
-- what the MVP apps load. This file seeds a live database for testing.

insert into venues (id, name_ar, name_en, category, description_ar, description_en, city, district, latitude, longitude, price_level, family_friendly, indoor_outdoor, reservation_needed, is_demo)
values
  (gen_random_uuid(), 'محمصة قهوة مختصة — العليا (تجريبي)', 'Specialty Coffee Roastery — Olaya (Demo)', 'cafe', 'قهوة مختصة وجلسات هادئة.', 'Specialty coffee, calm seating.', 'riyadh', 'العليا', 24.6949, 46.6853, 2, true, 'indoor', false, true),
  (gen_random_uuid(), 'كافيه الجلسات الخارجية — حطين (تجريبي)', 'Terrace Café — Hittin (Demo)', 'cafe', 'جلسات خارجية وأجواء مسائية.', 'Outdoor terrace, evening vibes.', 'riyadh', 'حطين', 24.7601, 46.5942, 3, true, 'mixed', false, true),
  (gen_random_uuid(), 'مطعم شارع التحلية (تجريبي)', 'Tahlia Street Restaurant (Demo)', 'restaurant', 'عشاء بأجواء حيوية.', 'Lively dinner scene.', 'riyadh', 'السليمانية', 24.6995, 46.6969, 3, true, 'mixed', true, true),
  (gen_random_uuid(), 'منطقة فعاليات ترفيهية — حطين (تجريبي)', 'Entertainment Events Zone — Hittin (Demo)', 'event', 'فعاليات موسمية.', 'Seasonal events zone.', 'riyadh', 'حطين', 24.7648, 46.5837, 3, true, 'mixed', true, true),
  (gen_random_uuid(), 'منطقة الدرعية التاريخية (تجريبي)', 'Historic Diriyah Area (Demo)', 'tourism', 'تراث نجدي وتجارب ثقافية.', 'Najdi heritage & culture.', 'riyadh', 'الدرعية', 24.7336, 46.5765, 3, true, 'mixed', true, true);

-- For the full 25-venue demo catalog, generate from TypeScript:
--   node scripts/export-seed-sql.mjs > supabase/seed/seed_full.sql   (post-MVP helper)
