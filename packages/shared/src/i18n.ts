/**
 * i18n — Arabic-first with English fallback.
 * `ar` is the default locale; layout direction follows the locale (RTL for ar).
 */

import type { CrowdLevel, Locale, ParkingLevel, QueueLevel, VenueCategory, VenueStatus } from './types';

export const DEFAULT_LOCALE: Locale = 'ar';

export const isRTL = (locale: Locale): boolean => locale === 'ar';

const dict = {
  // Brand / global
  app_name: { ar: 'وين', en: 'Wain' },
  tagline: { ar: 'وين نروح الليلة؟', en: 'Where to tonight?' },
  demo_data_badge: { ar: 'بيانات تجريبية', en: 'Demo data' },
  city_riyadh: { ar: 'الرياض', en: 'Riyadh' },
  coming_soon: { ar: 'قريباً', en: 'Coming soon' },

  // Tabs
  tab_tonight: { ar: 'الليلة', en: 'Tonight' },
  tab_map: { ar: 'الخريطة', en: 'Map' },
  tab_passport: { ar: 'الجواز', en: 'Passport' },
  tab_plans: { ar: 'الخطط', en: 'Plans' },
  tab_profile: { ar: 'حسابي', en: 'Profile' },

  // Core signals
  live_now: { ar: 'الأماكن الحية الآن', en: 'Live now' },
  worth_going: { ar: 'يستاهل الروحة؟', en: 'Worth going?' },
  worth_now: { ar: 'يستاهل الحين', en: 'Worth it now' },
  crowd: { ar: 'الزحمة', en: 'Crowd' },
  parking: { ar: 'المواقف', en: 'Parking' },
  queue: { ar: 'الطابور', en: 'Queue' },
  vibe: { ar: 'الجو العام', en: 'Vibe' },
  confidence: { ar: 'دقة الإشارة', en: 'Signal confidence' },

  // Statuses
  status_quiet: { ar: 'هادي', en: 'Quiet' },
  status_good_vibe: { ar: 'جوه حلو', en: 'Good vibe' },
  status_busy: { ar: 'زحمة', en: 'Busy' },
  status_packed: { ar: 'مليان مرة', en: 'Packed' },
  status_not_worth_it: { ar: 'ما يستاهل الحين', en: 'Not worth it now' },
  status_unknown: { ar: 'غير معروف', en: 'Unknown' },

  // Levels
  crowd_quiet: { ar: 'هادي', en: 'Quiet' },
  crowd_moderate: { ar: 'متوسط', en: 'Moderate' },
  crowd_busy: { ar: 'زحمة', en: 'Busy' },
  crowd_packed: { ar: 'مليان', en: 'Packed' },
  queue_none: { ar: 'بدون طابور', en: 'No queue' },
  queue_short: { ar: 'طابور قصير', en: 'Short queue' },
  queue_medium: { ar: 'طابور متوسط', en: 'Medium queue' },
  queue_long: { ar: 'طابور طويل', en: 'Long queue' },
  parking_easy: { ar: 'مواقف سهلة', en: 'Easy parking' },
  parking_moderate: { ar: 'مواقف متوسطة', en: 'Some parking' },
  parking_hard: { ar: 'مواقف صعبة', en: 'Hard parking' },

  // Actions
  report_vibe: { ar: 'قيّم الجو', en: 'Report vibe' },
  check_in: { ar: 'سجّل حضورك', en: 'Check in' },
  create_plan: { ar: 'سوّوا خطة', en: 'Create plan' },
  share_spot: { ar: 'شارك المكان', en: 'Share this spot' },
  share_plan: { ar: 'شارك الخطة', en: 'Share plan' },
  vote_place: { ar: 'صوّتوا على المكان', en: 'Vote on the place' },
  im_in: { ar: 'أنا داخل', en: "I'm in" },
  save_venue: { ar: 'احفظ المكان', en: 'Save' },
  book_external: { ar: 'احجز (رابط خارجي)', en: 'Book (external link)' },
  submit: { ar: 'إرسال', en: 'Submit' },
  next: { ar: 'التالي', en: 'Next' },
  skip: { ar: 'تخطي', en: 'Skip' },
  back: { ar: 'رجوع', en: 'Back' },
  close: { ar: 'إغلاق', en: 'Close' },
  report_abuse: { ar: 'تبليغ عن محتوى', en: 'Report abuse' },

  // Passport
  passport_title: { ar: 'جواز الرياض الليلي', en: 'Riyadh Night Passport' },
  collect_stamp: { ar: 'اجمع ختمك', en: 'Collect your stamp' },
  stamp_unlocked: { ar: 'تم فتح الختم', en: 'Stamp unlocked' },
  trail_completed: { ar: 'كملت المسار! 🎉', en: 'Trail completed! 🎉' },
  join_campaign: { ar: 'انضم للجواز', en: 'Join passport' },
  joined: { ar: 'منضم', en: 'Joined' },
  progress: { ar: 'تقدمك', en: 'Your progress' },
  stamps: { ar: 'الأختام', en: 'Stamps' },
  reward: { ar: 'المكافأة', en: 'Reward' },

  // Onboarding
  onboarding_welcome: { ar: 'أهلاً! وين نروح الليلة؟', en: 'Welcome! Where to tonight?' },
  onboarding_sub: { ar: 'شوف وش صاير بالرياض الحين: الزحمة، الجو، ويستاهل ولا لا.', en: 'See what is happening in Riyadh right now: crowd, vibe, and whether it is worth it.' },
  choose_city: { ar: 'اختر مدينتك', en: 'Choose your city' },
  choose_interests: { ar: 'وش يعجبك؟', en: 'What do you like?' },
  privacy_title: { ar: 'خصوصيتك أولاً', en: 'Privacy first' },
  privacy_explanation: {
    ar: 'ما نعرض موقعك الدقيق أبداً. تسجيل الحضور خاص افتراضياً، والزحمة تظهر كأرقام مجمّعة فقط. الموقع اختياري ويُستخدم فقط لترتيب الأماكن القريبة.',
    en: 'We never show your exact location. Check-ins are private by default, and crowd levels are aggregate-only. Location access is optional and only used to sort nearby places.',
  },
  allow_location: { ar: 'السماح بالموقع (اختياري)', en: 'Allow location (optional)' },
  continue_without_location: { ar: 'المتابعة بدون موقع', en: 'Continue without location' },
  auth_placeholder: { ar: 'تسجيل الدخول (تجريبي)', en: 'Sign in (demo)' },
  auth_phone: { ar: 'رقم الجوال', en: 'Phone' },
  auth_email: { ar: 'البريد الإلكتروني', en: 'Email' },
  auth_social: { ar: 'حساب اجتماعي', en: 'Social' },

  // Filters
  filter_near_me: { ar: 'قريب مني', en: 'Near me' },
  filter_trending: { ar: 'رايج الحين', en: 'Trending now' },
  filter_family: { ar: 'عائلي', en: 'Family-friendly' },
  filter_friends: { ar: 'شباب/شلة', en: 'Friends/group' },
  filter_outdoor: { ar: 'خارجي', en: 'Outdoor' },
  filter_indoor: { ar: 'داخلي', en: 'Indoor' },
  filter_parking_easy: { ar: 'مواقف سهلة', en: 'Parking easy' },
  filter_reservation: { ar: 'يحتاج حجز', en: 'Reservation needed' },
  filter_budget: { ar: 'اقتصادي', en: 'Budget' },
  filter_premium: { ar: 'فخم', en: 'Premium' },
  filter_events_tonight: { ar: 'فعاليات الليلة', en: 'Events tonight' },
  filter_passport: { ar: 'فيه ختم', en: 'Passport eligible' },

  // Categories
  cat_cafe: { ar: 'كافيهات', en: 'Cafés' },
  cat_restaurant: { ar: 'مطاعم', en: 'Restaurants' },
  cat_event: { ar: 'فعاليات', en: 'Events' },
  cat_mall: { ar: 'مولات', en: 'Malls' },
  cat_activity: { ar: 'أنشطة', en: 'Activities' },
  cat_family: { ar: 'عائلي', en: 'Family' },
  cat_luxury: { ar: 'فخم', en: 'Luxury' },
  cat_outdoor: { ar: 'خارجي', en: 'Outdoor' },
  cat_hidden_gem: { ar: 'أماكن مخفية', en: 'Hidden gems' },
  cat_tourism: { ar: 'سياحة', en: 'Tourism' },
  cat_entertainment: { ar: 'ترفيه', en: 'Entertainment' },
  cat_sports: { ar: 'رياضة', en: 'Sports' },
  cat_gaming: { ar: 'قيمنق', en: 'Gaming' },
  cat_district: { ar: 'أحياء', en: 'Districts' },

  // Reports
  report_title: { ar: 'وش الوضع هناك؟', en: 'What is it like there?' },
  report_worth: { ar: 'يستاهل؟', en: 'Worth it?' },
  report_yes: { ar: 'يستاهل', en: 'Worth it' },
  report_no: { ar: 'ما يستاهل', en: 'Not worth it' },
  report_note: { ar: 'ملاحظة (اختياري)', en: 'Note (optional)' },
  report_photo: { ar: 'صورة (اختياري)', en: 'Photo (optional)' },
  report_thanks: { ar: 'شكراً! تقريرك يساعد الكل 🙌', en: 'Thanks! Your report helps everyone 🙌' },

  // Check-in
  checkin_private: { ar: 'حضور خاص (الافتراضي)', en: 'Private check-in (default)' },
  checkin_public: { ar: 'حضور عام (بدون كشف هويتك)', en: 'Public check-in (identity hidden)' },
  checkin_done: { ar: 'تم تسجيل حضورك', en: 'Checked in' },

  // Plans
  plan_new: { ar: 'خطة جديدة', en: 'New plan' },
  plan_pick_venues: { ar: 'اختر من مكانين إلى خمسة', en: 'Pick 2–5 places' },
  plan_invite: { ar: 'ادعُ أصحابك برابط', en: 'Invite friends with a link' },
  plan_winner: { ar: 'المكان المختار', en: 'Selected place' },
  plan_time: { ar: 'الوقت', en: 'Time' },
  plan_notes: { ar: 'ملاحظات', en: 'Notes' },
  votes: { ar: 'الأصوات', en: 'Votes' },

  // Profile / scout
  scout_score: { ar: 'نقاط الكشاف', en: 'Scout score' },
  my_checkins: { ar: 'سجل حضوري', en: 'My check-ins' },
  my_stamps: { ar: 'أختامي', en: 'My stamps' },
  delete_account: { ar: 'حذف حسابي وبياناتي', en: 'Delete my account & data' },
  language: { ar: 'اللغة', en: 'Language' },

  // Share cards
  card_alive: { ar: 'المكان حيّ الليلة 🔥', en: 'This place is alive tonight 🔥' },
  card_queue_long: { ar: 'الطابور طويل، خذها بعلمك ⏳', en: 'Queue is long, heads up ⏳' },
  card_weekly_leaderboard: { ar: 'متصدرين الأسبوع', en: 'Weekly leaderboard' },
} as const;

export type I18nKey = keyof typeof dict;

export function t(key: I18nKey, locale: Locale = DEFAULT_LOCALE): string {
  return dict[key][locale];
}

export const statusKey = (s: VenueStatus): I18nKey => `status_${s}` as I18nKey;
export const crowdKey = (c: CrowdLevel): I18nKey => `crowd_${c}` as I18nKey;
export const queueKey = (q: QueueLevel): I18nKey => `queue_${q}` as I18nKey;
export const parkingKey = (p: ParkingLevel): I18nKey => `parking_${p}` as I18nKey;
export const categoryKey = (c: VenueCategory): I18nKey => `cat_${c}` as I18nKey;

/** Status → color token + icon. Never rely on color alone (X2 in acceptance criteria). */
export const STATUS_META: Record<VenueStatus, { color: string; icon: string }> = {
  quiet: { color: '#8E9AAF', icon: '🌙' },
  good_vibe: { color: '#2EC4B6', icon: '✨' },
  busy: { color: '#FF9F1C', icon: '🔥' },
  packed: { color: '#E71D36', icon: '🚧' },
  not_worth_it: { color: '#6C757D', icon: '👎' },
  unknown: { color: '#4A5568', icon: '❔' },
};
