/**
 * DEMO SEED DATA — live activity generator.
 *
 * Generates a deterministic set of demo reports/check-ins RELATIVE TO `now`
 * so the map looks alive in a demo. This is clearly-labeled sample data, not
 * an assertion about any real venue's crowd level (all venues are demo
 * archetypes; every note is tagged "(تجريبي)").
 */

import type { Checkin, CrowdLevel, ParkingLevel, QueueLevel, VenueLiveReport, VibeLevel, VenueStatusUpdate } from '../types';
import { minutesAgo } from '../ids';

interface DemoReportSpec {
  venue: string;
  user: string;
  scout: number;
  ageMin: number;
  crowd: CrowdLevel;
  queue: QueueLevel;
  parking: ParkingLevel;
  vibe: VibeLevel;
  worth: boolean;
  note?: string;
}

// A believable Thursday-night spread: some venues hot, one packed with a long
// queue, one explicitly "not worth it", several with too few signals (privacy
// suppression demo), and the rest unknown.
const REPORT_SPECS: DemoReportSpec[] = [
  // Hittin terrace café — alive tonight (4 signals → public)
  { venue: 'ven_cafe_hittin', user: 'usr_scout_1', scout: 88, ageMin: 12, crowd: 'busy', queue: 'short', parking: 'moderate', vibe: 5, worth: true, note: 'الجو خرافي الليلة (تجريبي)' },
  { venue: 'ven_cafe_hittin', user: 'usr_scout_2', scout: 55, ageMin: 25, crowd: 'busy', queue: 'short', parking: 'moderate', vibe: 4, worth: true },
  { venue: 'ven_cafe_hittin', user: 'usr_scout_3', scout: 20, ageMin: 40, crowd: 'moderate', queue: 'none', parking: 'easy', vibe: 4, worth: true },
  { venue: 'ven_cafe_hittin', user: 'usr_scout_2', scout: 55, ageMin: 70, crowd: 'moderate', queue: 'none', parking: 'easy', vibe: 5, worth: true, note: 'يستاهل قبل ما يزحم (تجريبي)' },

  // Events zone — packed with a long queue (worth it but heavy)
  { venue: 'ven_event_boulevard_style', user: 'usr_scout_1', scout: 88, ageMin: 8, crowd: 'packed', queue: 'long', parking: 'hard', vibe: 5, worth: true, note: 'مليان بس يستاهل (تجريبي)' },
  { venue: 'ven_event_boulevard_style', user: 'usr_scout_2', scout: 55, ageMin: 20, crowd: 'packed', queue: 'long', parking: 'hard', vibe: 4, worth: true },
  { venue: 'ven_event_boulevard_style', user: 'usr_scout_3', scout: 20, ageMin: 35, crowd: 'packed', queue: 'medium', parking: 'hard', vibe: 4, worth: false, note: 'الطابور طويل مرة (تجريبي)' },

  // Tahlia restaurant — good vibe
  { venue: 'ven_rest_tahlia', user: 'usr_scout_2', scout: 55, ageMin: 15, crowd: 'moderate', queue: 'short', parking: 'moderate', vibe: 4, worth: true },
  { venue: 'ven_rest_tahlia', user: 'usr_scout_1', scout: 88, ageMin: 45, crowd: 'moderate', queue: 'none', parking: 'moderate', vibe: 4, worth: true },
  { venue: 'ven_rest_tahlia', user: 'usr_scout_3', scout: 20, ageMin: 60, crowd: 'busy', queue: 'short', parking: 'hard', vibe: 4, worth: true },

  // Food truck yard — not worth it tonight
  { venue: 'ven_rest_food_truck', user: 'usr_scout_3', scout: 20, ageMin: 18, crowd: 'quiet', queue: 'none', parking: 'easy', vibe: 2, worth: false, note: 'أغلب العربات مقفلة (تجريبي)' },
  { venue: 'ven_rest_food_truck', user: 'usr_scout_2', scout: 55, ageMin: 30, crowd: 'quiet', queue: 'none', parking: 'easy', vibe: 2, worth: false },
  { venue: 'ven_rest_food_truck', user: 'usr_scout_1', scout: 88, ageMin: 55, crowd: 'quiet', queue: 'none', parking: 'easy', vibe: 1, worth: false },

  // Gaming lounge — good vibe
  { venue: 'ven_act_gaming', user: 'usr_scout_3', scout: 20, ageMin: 10, crowd: 'moderate', queue: 'none', parking: 'easy', vibe: 5, worth: true, note: 'بطولة الليلة (تجريبي)' },
  { venue: 'ven_act_gaming', user: 'usr_scout_1', scout: 88, ageMin: 50, crowd: 'moderate', queue: 'none', parking: 'easy', vibe: 4, worth: true },
  { venue: 'ven_act_gaming', user: 'usr_scout_2', scout: 55, ageMin: 80, crowd: 'busy', queue: 'short', parking: 'easy', vibe: 4, worth: true },

  // Lookout — quiet & nice
  { venue: 'ven_out_sky_view', user: 'usr_scout_1', scout: 88, ageMin: 22, crowd: 'quiet', queue: 'none', parking: 'easy', vibe: 4, worth: true, note: 'جو رايق للقعدة (تجريبي)' },
  { venue: 'ven_out_sky_view', user: 'usr_scout_2', scout: 55, ageMin: 65, crowd: 'quiet', queue: 'none', parking: 'easy', vibe: 4, worth: true },
  { venue: 'ven_out_sky_view', user: 'usr_scout_3', scout: 20, ageMin: 95, crowd: 'moderate', queue: 'none', parking: 'easy', vibe: 3, worth: true },

  // Book café — only 2 signals → privacy suppression demo (public sees unknown)
  { venue: 'ven_gem_bookcafe', user: 'usr_scout_1', scout: 88, ageMin: 30, crowd: 'quiet', queue: 'none', parking: 'easy', vibe: 5, worth: true },
  { venue: 'ven_gem_bookcafe', user: 'usr_scout_2', scout: 55, ageMin: 75, crowd: 'quiet', queue: 'none', parking: 'easy', vibe: 4, worth: true },

  // Diriyah — stale reports (~5h) → low confidence
  { venue: 'ven_tour_diriyah', user: 'usr_scout_1', scout: 88, ageMin: 290, crowd: 'busy', queue: 'medium', parking: 'moderate', vibe: 5, worth: true },
  { venue: 'ven_tour_diriyah', user: 'usr_scout_2', scout: 55, ageMin: 310, crowd: 'busy', queue: 'medium', parking: 'moderate', vibe: 4, worth: true },
  { venue: 'ven_tour_diriyah', user: 'usr_scout_3', scout: 20, ageMin: 330, crowd: 'moderate', queue: 'short', parking: 'easy', vibe: 4, worth: true },
];

const CHECKIN_SPECS: Array<{ venue: string; user: string; ageMin: number }> = [
  { venue: 'ven_cafe_hittin', user: 'usr_scout_1', ageMin: 12 },
  { venue: 'ven_cafe_hittin', user: 'usr_scout_2', ageMin: 26 },
  { venue: 'ven_event_boulevard_style', user: 'usr_scout_1', ageMin: 9 },
  { venue: 'ven_event_boulevard_style', user: 'usr_scout_2', ageMin: 21 },
  { venue: 'ven_event_boulevard_style', user: 'usr_scout_3', ageMin: 36 },
  { venue: 'ven_act_gaming', user: 'usr_scout_3', ageMin: 11 },
  { venue: 'ven_rest_tahlia', user: 'usr_scout_2', ageMin: 16 },
];

export function generateDemoReports(now: Date): VenueLiveReport[] {
  return REPORT_SPECS.map((s, i) => ({
    id: `rep_demo_${i + 1}`,
    venue_id: s.venue,
    user_id: s.user,
    crowd_level: s.crowd,
    queue_level: s.queue,
    parking_level: s.parking,
    vibe_level: s.vibe,
    worth_it: s.worth,
    note: s.note ?? null,
    photo_url: null,
    visibility: 'public',
    reporter_scout_score: s.scout,
    moderation_status: s.note ? 'pending' : 'approved',
    created_at: minutesAgo(now, s.ageMin),
  }));
}

export function generateDemoCheckins(now: Date): Checkin[] {
  return CHECKIN_SPECS.map((s, i) => ({
    id: `chk_demo_${i + 1}`,
    user_id: s.user,
    venue_id: s.venue,
    visibility: 'private',
    source: 'manual',
    created_at: minutesAgo(now, s.ageMin),
  }));
}

export function generateDemoVenueUpdates(now: Date): VenueStatusUpdate[] {
  return [
    {
      id: 'vsu_demo_1',
      venue_id: 'ven_rest_olaya_rooftop',
      status: 'good_vibe',
      message_ar: 'طاولات متاحة الليلة، الإطلالة صافية (تحديث المكان — تجريبي)',
      message_en: 'Tables available tonight, clear skyline (venue update — demo)',
      created_at: minutesAgo(now, 20),
    },
  ];
}
