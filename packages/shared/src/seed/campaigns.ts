/**
 * DEMO SEED DATA — passport campaigns, stops, rewards, demo users.
 * All campaigns are `is_demo: true`. Rewards are placeholders only.
 */

import type { PassportCampaign, PassportStop, Reward, User } from '../types';

const STARTS = '2026-01-01T00:00:00.000Z';
const ENDS = '2026-12-31T23:59:59.000Z';

export const SEED_CAMPAIGNS: PassportCampaign[] = [
  {
    id: 'camp_riyadh_night',
    title_ar: 'جواز الرياض الليلي',
    title_en: 'Riyadh Night Passport',
    description_ar: 'اجمع ٦ أختام من أحياء الرياض الحية بالليل وافتح مكافأة الموسم.',
    description_en: 'Collect 6 stamps across Riyadh’s liveliest night spots and unlock the season reward.',
    type: 'mixed',
    city: 'riyadh',
    starts_at: STARTS,
    ends_at: ENDS,
    status: 'active',
    reward_description_ar: 'مكافأة تجريبية: شارة "ليل الرياض" + مزايا شركاء لاحقاً',
    reward_description_en: 'Placeholder reward: “Riyadh Nights” badge + partner perks later',
    required_stops: 6,
    is_demo: true,
  },
  {
    id: 'camp_cafe_trail',
    title_ar: 'مسار الكافيهات',
    title_en: 'Café Trail',
    description_ar: 'خمس محطات قهوة مختصة حول الرياض.',
    description_en: 'Five specialty coffee stops around Riyadh.',
    type: 'cafe_trail',
    city: 'riyadh',
    starts_at: STARTS,
    ends_at: ENDS,
    status: 'active',
    reward_description_ar: 'مكافأة تجريبية: شارة "كشاف القهوة"',
    reward_description_en: 'Placeholder reward: “Coffee Scout” badge',
    required_stops: 5,
    is_demo: true,
  },
  {
    id: 'camp_hidden_gems',
    title_ar: 'مسار الأماكن المخفية',
    title_en: 'Hidden Gems Trail',
    description_ar: 'أماكن ما يعرفها إلا أهل الرياض.',
    description_en: 'Spots only locals know.',
    type: 'hidden_gems_trail',
    city: 'riyadh',
    starts_at: STARTS,
    ends_at: ENDS,
    status: 'active',
    reward_description_ar: 'مكافأة تجريبية: شارة "مستكشف"',
    reward_description_en: 'Placeholder reward: “Explorer” badge',
    required_stops: 3,
    is_demo: true,
  },
  {
    id: 'camp_family_weekend',
    title_ar: 'مسار العائلة في الويكند',
    title_en: 'Family Weekend Trail',
    description_ar: 'أنشطة عائلية تناسب نهاية الأسبوع.',
    description_en: 'Family activities for the weekend.',
    type: 'family_weekend_trail',
    city: 'riyadh',
    starts_at: STARTS,
    ends_at: ENDS,
    status: 'active',
    reward_description_ar: 'مكافأة تجريبية: شارة "ويكند العائلة"',
    reward_description_en: 'Placeholder reward: “Family Weekend” badge',
    required_stops: 3,
    is_demo: true,
  },
  {
    id: 'camp_premium_night',
    title_ar: 'مسار الليلة الفخمة',
    title_en: 'Premium Night Trail',
    description_ar: 'عشاء فاخر وإطلالات ومقاهي راقية.',
    description_en: 'Fine dining, views, and upscale cafés.',
    type: 'premium_night_trail',
    city: 'riyadh',
    starts_at: STARTS,
    ends_at: ENDS,
    status: 'active',
    reward_description_ar: 'مكافأة تجريبية: شارة "ليلة بريميوم"',
    reward_description_en: 'Placeholder reward: “Premium Night” badge',
    required_stops: 3,
    is_demo: true,
  },
  {
    id: 'camp_tourism',
    title_ar: 'مسار سياحة الرياض',
    title_en: 'Riyadh Tourism Trail',
    description_ar: 'من الدرعية إلى الديرة: تاريخ الرياض في مسار واحد.',
    description_en: 'From Diriyah to Dirah: Riyadh’s history in one trail.',
    type: 'tourism_trail',
    city: 'riyadh',
    starts_at: STARTS,
    ends_at: ENDS,
    status: 'active',
    reward_description_ar: 'مكافأة تجريبية: شارة "ابن الرياض"',
    reward_description_en: 'Placeholder reward: “Riyadh Native” badge',
    required_stops: 2,
    is_demo: true,
  },
  {
    id: 'camp_event_season',
    title_ar: 'مسار فعاليات الموسم',
    title_en: 'Season Events Trail',
    description_ar: 'مسار بأسلوب مواسم الرياض — انتهى للتجربة.',
    description_en: 'Riyadh Season-style trail — ended, for demo purposes.',
    type: 'event_trail',
    city: 'riyadh',
    starts_at: '2025-10-01T00:00:00.000Z',
    ends_at: '2025-12-31T23:59:59.000Z',
    status: 'ended',
    reward_description_ar: 'مكافأة تجريبية: شارة "موسم ٢٥"',
    reward_description_en: 'Placeholder reward: “Season 25” badge',
    required_stops: 3,
    is_demo: true,
  },
];

const stop = (id: string, campaign_id: string, venue_id: string, ar: string, en: string, sort_order: number): PassportStop => ({
  id,
  campaign_id,
  venue_id,
  stamp_name_ar: ar,
  stamp_name_en: en,
  sort_order,
});

export const SEED_STOPS: PassportStop[] = [
  // Riyadh Night Passport — 8 stops, 6 required
  stop('stop_night_1', 'camp_riyadh_night', 'ven_cafe_hittin', 'ختم سهرة حطين', 'Hittin Night Stamp', 1),
  stop('stop_night_2', 'camp_riyadh_night', 'ven_rest_tahlia', 'ختم التحلية', 'Tahlia Stamp', 2),
  stop('stop_night_3', 'camp_riyadh_night', 'ven_event_boulevard_style', 'ختم الفعاليات', 'Events Zone Stamp', 3),
  stop('stop_night_4', 'camp_riyadh_night', 'ven_out_sky_view', 'ختم المطل', 'Lookout Stamp', 4),
  stop('stop_night_5', 'camp_riyadh_night', 'ven_cafe_malqa', 'ختم قهوة آخر الليل', 'Late Coffee Stamp', 5),
  stop('stop_night_6', 'camp_riyadh_night', 'ven_act_gaming', 'ختم القيمنق', 'Gaming Stamp', 6),
  stop('stop_night_7', 'camp_riyadh_night', 'ven_rest_olaya_rooftop', 'ختم الروف توب', 'Rooftop Stamp', 7),
  stop('stop_night_8', 'camp_riyadh_night', 'ven_tour_masmak', 'ختم الديرة', 'Dirah Stamp', 8),

  // Café Trail
  stop('stop_cafe_1', 'camp_cafe_trail', 'ven_cafe_olaya', 'ختم العليا', 'Olaya Stamp', 1),
  stop('stop_cafe_2', 'camp_cafe_trail', 'ven_cafe_hittin', 'ختم حطين', 'Hittin Stamp', 2),
  stop('stop_cafe_3', 'camp_cafe_trail', 'ven_cafe_yasmin', 'ختم الياسمين', 'Yasmin Stamp', 3),
  stop('stop_cafe_4', 'camp_cafe_trail', 'ven_cafe_dq', 'ختم السفارات', 'DQ Stamp', 4),
  stop('stop_cafe_5', 'camp_cafe_trail', 'ven_cafe_malqa', 'ختم الملقا', 'Malqa Stamp', 5),

  // Hidden Gems Trail
  stop('stop_gem_1', 'camp_hidden_gems', 'ven_gem_art_house', 'ختم بيت الفن', 'Art House Stamp', 1),
  stop('stop_gem_2', 'camp_hidden_gems', 'ven_gem_bookcafe', 'ختم المكتبة', 'Book Café Stamp', 2),
  stop('stop_gem_3', 'camp_hidden_gems', 'ven_out_wadi', 'ختم الوادي', 'Wadi Stamp', 3),

  // Family Weekend Trail
  stop('stop_fam_1', 'camp_family_weekend', 'ven_fam_park', 'ختم الحديقة', 'Park Stamp', 1),
  stop('stop_fam_2', 'camp_family_weekend', 'ven_fam_edutainment', 'ختم الترفيه التعليمي', 'Edutainment Stamp', 2),
  stop('stop_fam_3', 'camp_family_weekend', 'ven_mall_north', 'ختم المول', 'Mall Stamp', 3),

  // Premium Night Trail
  stop('stop_prem_1', 'camp_premium_night', 'ven_rest_hittin', 'ختم العشاء الفاخر', 'Fine Dining Stamp', 1),
  stop('stop_prem_2', 'camp_premium_night', 'ven_rest_olaya_rooftop', 'ختم الإطلالة', 'Skyline Stamp', 2),
  stop('stop_prem_3', 'camp_premium_night', 'ven_mall_luxury', 'ختم الفخامة', 'Luxury Stamp', 3),

  // Tourism Trail
  stop('stop_tour_1', 'camp_tourism', 'ven_tour_diriyah', 'ختم الدرعية', 'Diriyah Stamp', 1),
  stop('stop_tour_2', 'camp_tourism', 'ven_tour_masmak', 'ختم الديرة', 'Dirah Stamp', 2),

  // Ended season trail (demo of expiry behavior)
  stop('stop_seas_1', 'camp_event_season', 'ven_event_boulevard_style', 'ختم الموسم ١', 'Season Stamp 1', 1),
  stop('stop_seas_2', 'camp_event_season', 'ven_event_expo', 'ختم الموسم ٢', 'Season Stamp 2', 2),
  stop('stop_seas_3', 'camp_event_season', 'ven_event_live_show', 'ختم الموسم ٣', 'Season Stamp 3', 3),
];

export const SEED_REWARDS: Reward[] = [
  { id: 'rwd_night', campaign_id: 'camp_riyadh_night', title_ar: 'شارة ليل الرياض', title_en: 'Riyadh Nights Badge', description_ar: 'مكافأة تجريبية — الاستبدال الفعلي غير مفعّل في النسخة التجريبية.', description_en: 'Placeholder reward — real redemption is not enabled in the demo.', redemption_type: 'placeholder', status: 'active' },
  { id: 'rwd_cafe', campaign_id: 'camp_cafe_trail', title_ar: 'شارة كشاف القهوة', title_en: 'Coffee Scout Badge', description_ar: 'مكافأة تجريبية.', description_en: 'Placeholder reward.', redemption_type: 'placeholder', status: 'active' },
];

/** Demo users: the local session user + scouts who author demo reports. */
export const SEED_USERS: User[] = [
  { id: 'usr_demo', display_name: 'زائر وين', avatar_url: null, city: 'riyadh', language: 'ar', privacy_mode: 'private', scout_score: 12, interests: ['cafe', 'restaurant', 'event'], created_at: '2026-01-01T00:00:00.000Z' },
  { id: 'usr_scout_1', display_name: 'كشاف ١ (تجريبي)', avatar_url: null, city: 'riyadh', language: 'ar', privacy_mode: 'private', scout_score: 88, interests: ['cafe', 'hidden_gem'], created_at: '2026-01-01T00:00:00.000Z' },
  { id: 'usr_scout_2', display_name: 'كشاف ٢ (تجريبي)', avatar_url: null, city: 'riyadh', language: 'ar', privacy_mode: 'private', scout_score: 55, interests: ['restaurant', 'event'], created_at: '2026-01-01T00:00:00.000Z' },
  { id: 'usr_scout_3', display_name: 'كشاف ٣ (تجريبي)', avatar_url: null, city: 'riyadh', language: 'en', privacy_mode: 'private', scout_score: 20, interests: ['gaming', 'sports'], created_at: '2026-01-01T00:00:00.000Z' },
];
