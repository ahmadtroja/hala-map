/**
 * DEMO SEED DATA — Riyadh venues.
 *
 * Every record is `is_demo: true`. Names are generic archetypes tied to real
 * Riyadh DISTRICTS only — no real business is named or claimed, no crowd data
 * is asserted, and no residential locations are included. Coordinates are
 * approximate district centers, formatted to be PostGIS-compatible.
 */

import type { Venue } from '../types';

const SEED_CREATED_AT = '2026-01-01T18:00:00.000Z';

const v = (venue: Omit<Venue, 'is_demo' | 'created_at' | 'city' | 'opening_hours' | 'booking_url'> & Partial<Pick<Venue, 'booking_url' | 'opening_hours'>>): Venue => ({
  city: 'riyadh',
  booking_url: null,
  opening_hours: '16:00–02:00 (تجريبي)',
  ...venue,
  is_demo: true,
  created_at: SEED_CREATED_AT,
});

export const SEED_VENUES: Venue[] = [
  // ---- Cafés ----
  v({ id: 'ven_cafe_olaya', name_ar: 'محمصة قهوة مختصة — العليا (تجريبي)', name_en: 'Specialty Coffee Roastery — Olaya (Demo)', category: 'cafe', description_ar: 'قهوة مختصة وجلسات هادئة وسط العليا.', description_en: 'Specialty coffee with calm seating in central Olaya.', district: 'العليا', latitude: 24.6949, longitude: 46.6853, price_level: 2, family_friendly: true, indoor_outdoor: 'indoor', reservation_needed: false }),
  v({ id: 'ven_cafe_hittin', name_ar: 'كافيه الجلسات الخارجية — حطين (تجريبي)', name_en: 'Terrace Café — Hittin (Demo)', category: 'cafe', description_ar: 'جلسات خارجية وأجواء مسائية في حطين.', description_en: 'Outdoor terrace seating and evening vibes in Hittin.', district: 'حطين', latitude: 24.7601, longitude: 46.5942, price_level: 3, family_friendly: true, indoor_outdoor: 'mixed', reservation_needed: false }),
  v({ id: 'ven_cafe_yasmin', name_ar: 'كافيه الحي الهادي — الياسمين (تجريبي)', name_en: 'Neighborhood Café — Al Yasmin (Demo)', category: 'cafe', description_ar: 'مكان قريب وهادي لقهوة آخر الليل.', description_en: 'A quiet neighborhood spot for late-night coffee.', district: 'الياسمين', latitude: 24.8228, longitude: 46.6435, price_level: 1, family_friendly: true, indoor_outdoor: 'indoor', reservation_needed: false }),
  v({ id: 'ven_cafe_dq', name_ar: 'كافيه الممشى — حي السفارات (تجريبي)', name_en: 'Promenade Café — Diplomatic Quarter (Demo)', category: 'cafe', description_ar: 'قهوة بعد المشي في ممشى حي السفارات.', description_en: 'Coffee after a walk on the DQ promenade.', district: 'حي السفارات', latitude: 24.6811, longitude: 46.6236, price_level: 2, family_friendly: true, indoor_outdoor: 'mixed', reservation_needed: false }),
  v({ id: 'ven_cafe_malqa', name_ar: 'كوفي شوب متأخر — الملقا (تجريبي)', name_en: 'Late-Night Coffee — Al Malqa (Demo)', category: 'cafe', description_ar: 'يفتح لآخر الليل، مناسب للشلة.', description_en: 'Open late, good for groups.', district: 'الملقا', latitude: 24.8033, longitude: 46.6013, price_level: 2, family_friendly: false, indoor_outdoor: 'indoor', reservation_needed: false }),

  // ---- Restaurants ----
  v({ id: 'ven_rest_tahlia', name_ar: 'مطعم شارع التحلية (تجريبي)', name_en: 'Tahlia Street Restaurant (Demo)', category: 'restaurant', description_ar: 'عشاء على شارع التحلية بأجواء حيوية.', description_en: 'Dinner on Tahlia street with a lively scene.', district: 'السليمانية', latitude: 24.6995, longitude: 46.6969, price_level: 3, family_friendly: true, indoor_outdoor: 'mixed', reservation_needed: true, booking_url: 'https://example.com/booking-placeholder' }),
  v({ id: 'ven_rest_hittin', name_ar: 'مطعم فاخر — حطين (تجريبي)', name_en: 'Fine Dining — Hittin (Demo)', category: 'luxury', description_ar: 'تجربة عشاء راقية تحتاج حجز مسبق.', description_en: 'Premium dinner experience, reservation required.', district: 'حطين', latitude: 24.7565, longitude: 46.5891, price_level: 4, family_friendly: false, indoor_outdoor: 'indoor', reservation_needed: true, booking_url: 'https://example.com/booking-placeholder' }),
  v({ id: 'ven_rest_nakheel', name_ar: 'مطعم عائلي — النخيل (تجريبي)', name_en: 'Family Restaurant — Al Nakheel (Demo)', category: 'restaurant', description_ar: 'مناسب للعوائل والمجموعات الكبيرة.', description_en: 'Great for families and big groups.', district: 'النخيل', latitude: 24.7482, longitude: 46.6318, price_level: 2, family_friendly: true, indoor_outdoor: 'indoor', reservation_needed: false }),
  v({ id: 'ven_rest_food_truck', name_ar: 'ساحة فود تراكس — قرطبة (تجريبي)', name_en: 'Food Truck Yard — Qurtubah (Demo)', category: 'restaurant', description_ar: 'عربات طعام وجلسات خارجية شبابية.', description_en: 'Food trucks and casual outdoor seating.', district: 'قرطبة', latitude: 24.8021, longitude: 46.7412, price_level: 1, family_friendly: true, indoor_outdoor: 'outdoor', reservation_needed: false }),
  v({ id: 'ven_rest_olaya_rooftop', name_ar: 'مطعم روف توب — العليا (تجريبي)', name_en: 'Rooftop Restaurant — Olaya (Demo)', category: 'luxury', description_ar: 'إطلالة على أبراج الرياض مع عشاء متأخر.', description_en: 'Skyline views with late dinner.', district: 'العليا', latitude: 24.7113, longitude: 46.6745, price_level: 4, family_friendly: false, indoor_outdoor: 'outdoor', reservation_needed: true, booking_url: 'https://example.com/booking-placeholder' }),

  // ---- Events / entertainment ----
  v({ id: 'ven_event_boulevard_style', name_ar: 'منطقة فعاليات ترفيهية — حطين (تجريبي)', name_en: 'Entertainment Events Zone — Hittin (Demo)', category: 'event', description_ar: 'منطقة فعاليات موسمية بأسلوب مواسم الرياض.', description_en: 'Seasonal events zone, Riyadh Season style.', district: 'حطين', latitude: 24.7648, longitude: 46.5837, price_level: 3, family_friendly: true, indoor_outdoor: 'mixed', reservation_needed: true, booking_url: 'https://example.com/booking-placeholder' }),
  v({ id: 'ven_event_expo', name_ar: 'معرض مؤقت — واجهة الرياض (تجريبي)', name_en: 'Pop-up Expo — Riyadh Front (Demo)', category: 'event', description_ar: 'معرض منبثق لفترة محدودة.', description_en: 'Limited-time pop-up expo.', district: 'واجهة الرياض', latitude: 24.9541, longitude: 46.7003, price_level: 2, family_friendly: true, indoor_outdoor: 'indoor', reservation_needed: false }),
  v({ id: 'ven_event_live_show', name_ar: 'عرض حي — منطقة المربع (تجريبي)', name_en: 'Live Show — Al Murabba (Demo)', category: 'entertainment', description_ar: 'عروض حية مسائية بتذاكر خارجية.', description_en: 'Evening live shows, external ticketing.', district: 'المربع', latitude: 24.6635, longitude: 46.7095, price_level: 3, family_friendly: true, indoor_outdoor: 'indoor', reservation_needed: true, booking_url: 'https://example.com/booking-placeholder' }),

  // ---- Malls ----
  v({ id: 'ven_mall_north', name_ar: 'مول شمال الرياض (تجريبي)', name_en: 'North Riyadh Mall (Demo)', category: 'mall', description_ar: 'تسوق ومقاهي وسينما تحت سقف واحد.', description_en: 'Shopping, cafés and cinema under one roof.', district: 'الصحافة', latitude: 24.7935, longitude: 46.6367, price_level: 2, family_friendly: true, indoor_outdoor: 'indoor', reservation_needed: false }),
  v({ id: 'ven_mall_luxury', name_ar: 'مول فاخر — العليا (تجريبي)', name_en: 'Luxury Mall — Olaya (Demo)', category: 'mall', description_ar: 'ماركات عالمية ومطاعم راقية.', description_en: 'High-end brands and upscale dining.', district: 'العليا', latitude: 24.6911, longitude: 46.6689, price_level: 4, family_friendly: true, indoor_outdoor: 'indoor', reservation_needed: false }),

  // ---- Activities / gaming / sports ----
  v({ id: 'ven_act_karting', name_ar: 'حلبة كارتنق — الرمال (تجريبي)', name_en: 'Karting Track — Al Rimal (Demo)', category: 'activity', description_ar: 'سباقات كارتنق للشلة في الليل.', description_en: 'Night karting races for groups.', district: 'الرمال', latitude: 24.8107, longitude: 46.8235, price_level: 3, family_friendly: true, indoor_outdoor: 'outdoor', reservation_needed: true, booking_url: 'https://example.com/booking-placeholder' }),
  v({ id: 'ven_act_gaming', name_ar: 'صالة قيمنق — الملقا (تجريبي)', name_en: 'Gaming Lounge — Al Malqa (Demo)', category: 'gaming', description_ar: 'بلايستيشن وبي سي وبطولات أسبوعية.', description_en: 'Console + PC lounge with weekly tournaments.', district: 'الملقا', latitude: 24.8069, longitude: 46.6088, price_level: 2, family_friendly: false, indoor_outdoor: 'indoor', reservation_needed: false }),
  v({ id: 'ven_act_padel', name_ar: 'ملاعب بادل — الياسمين (تجريبي)', name_en: 'Padel Courts — Al Yasmin (Demo)', category: 'sports', description_ar: 'ملاعب بادل ليلية تحتاج حجز.', description_en: 'Night padel courts, booking needed.', district: 'الياسمين', latitude: 24.8265, longitude: 46.6501, price_level: 2, family_friendly: true, indoor_outdoor: 'outdoor', reservation_needed: true, booking_url: 'https://example.com/booking-placeholder' }),

  // ---- Family / parks ----
  v({ id: 'ven_fam_park', name_ar: 'حديقة عائلية كبرى — الملز (تجريبي)', name_en: 'Grand Family Park — Al Malaz (Demo)', category: 'family', description_ar: 'مساحات خضراء وألعاب أطفال ومقاهي متنقلة.', description_en: 'Green spaces, kids play areas, coffee carts.', district: 'الملز', latitude: 24.6708, longitude: 46.7355, price_level: 1, family_friendly: true, indoor_outdoor: 'outdoor', reservation_needed: false }),
  v({ id: 'ven_fam_edutainment', name_ar: 'مركز ترفيه تعليمي — الروضة (تجريبي)', name_en: 'Edutainment Center — Al Rawdah (Demo)', category: 'family', description_ar: 'أنشطة تفاعلية للأطفال والعوائل.', description_en: 'Interactive activities for kids and families.', district: 'الروضة', latitude: 24.7189, longitude: 46.7664, price_level: 2, family_friendly: true, indoor_outdoor: 'indoor', reservation_needed: false }),

  // ---- Outdoor ----
  v({ id: 'ven_out_wadi', name_ar: 'ممشى وادي حنيفة (تجريبي)', name_en: 'Wadi Hanifah Walkway (Demo)', category: 'outdoor', description_ar: 'مشي وجلسات طبيعية على ضفاف الوادي.', description_en: 'Walking paths and nature seating along the wadi.', district: 'وادي حنيفة', latitude: 24.6321, longitude: 46.5808, price_level: 1, family_friendly: true, indoor_outdoor: 'outdoor', reservation_needed: false }),
  v({ id: 'ven_out_sky_view', name_ar: 'مطل الرياض الليلي — المعذر (تجريبي)', name_en: 'Riyadh Night Lookout — Al Mathar (Demo)', category: 'outdoor', description_ar: 'مطل مفتوح لمشاهدة أضواء المدينة.', description_en: 'Open lookout over the city lights.', district: 'المعذر', latitude: 24.6672, longitude: 46.6229, price_level: 1, family_friendly: true, indoor_outdoor: 'outdoor', reservation_needed: false }),

  // ---- Hidden gems ----
  v({ id: 'ven_gem_art_house', name_ar: 'بيت فن مخفي — الدرعية الجديدة (تجريبي)', name_en: 'Hidden Art House — New Diriyah (Demo)', category: 'hidden_gem', description_ar: 'معرض فني صغير ما يعرفه إلا القليل.', description_en: 'A small gallery few people know about.', district: 'الدرعية', latitude: 24.7371, longitude: 46.5722, price_level: 1, family_friendly: true, indoor_outdoor: 'indoor', reservation_needed: false }),
  v({ id: 'ven_gem_bookcafe', name_ar: 'مكتبة-كافيه هادئة — غرناطة (تجريبي)', name_en: 'Quiet Book Café — Ghirnatah (Demo)', category: 'hidden_gem', description_ar: 'كتب وقهوة وجو هادي بعيد عن الزحمة.', description_en: 'Books, coffee, calm — away from the crowd.', district: 'غرناطة', latitude: 24.7793, longitude: 46.7581, price_level: 1, family_friendly: true, indoor_outdoor: 'indoor', reservation_needed: false }),

  // ---- Tourism ----
  v({ id: 'ven_tour_diriyah', name_ar: 'منطقة الدرعية التاريخية (تجريبي)', name_en: 'Historic Diriyah Area (Demo)', category: 'tourism', description_ar: 'تراث نجدي وممرات طينية وتجارب ثقافية.', description_en: 'Najdi heritage, mud-brick lanes, cultural experiences.', district: 'الدرعية', latitude: 24.7336, longitude: 46.5765, price_level: 3, family_friendly: true, indoor_outdoor: 'mixed', reservation_needed: true, booking_url: 'https://example.com/booking-placeholder' }),
  v({ id: 'ven_tour_masmak', name_ar: 'حي الديرة التاريخي (تجريبي)', name_en: 'Historic Dirah Quarter (Demo)', category: 'tourism', description_ar: 'أسواق شعبية ومعالم تاريخية وسط الرياض.', description_en: 'Traditional souqs and historic landmarks in old Riyadh.', district: 'الديرة', latitude: 24.6308, longitude: 46.7134, price_level: 1, family_friendly: true, indoor_outdoor: 'mixed', reservation_needed: false }),
];

export const SEED_VENUE_IDS = SEED_VENUES.map((venue) => venue.id);
