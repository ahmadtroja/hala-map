/**
 * Wain / وين — core data model types.
 * Mirrors the Supabase schema in /supabase/migrations. Location fields keep
 * plain latitude/longitude so they map onto a PostGIS geography(Point,4326)
 * column when a live database is wired in.
 */

// ---------- Enums / unions ----------

export type CrowdLevel = 'quiet' | 'moderate' | 'busy' | 'packed';
export type QueueLevel = 'none' | 'short' | 'medium' | 'long';
export type ParkingLevel = 'easy' | 'moderate' | 'hard';
/** 1 = dead, 5 = amazing vibe */
export type VibeLevel = 1 | 2 | 3 | 4 | 5;

/** Public venue status shown on the map. */
export type VenueStatus =
  | 'quiet'
  | 'good_vibe'
  | 'busy'
  | 'packed'
  | 'not_worth_it'
  | 'unknown';

export type Visibility = 'private' | 'public';

export type VenueCategory =
  | 'cafe'
  | 'restaurant'
  | 'event'
  | 'mall'
  | 'activity'
  | 'family'
  | 'luxury'
  | 'outdoor'
  | 'hidden_gem'
  | 'tourism'
  | 'entertainment'
  | 'sports'
  | 'gaming'
  | 'district';

export type PriceLevel = 1 | 2 | 3 | 4;
export type IndoorOutdoor = 'indoor' | 'outdoor' | 'mixed';

export type CheckinSource = 'manual' | 'gps' | 'qr' | 'venue_code';
export type StampVerificationMethod = 'gps_proximity' | 'qr_code' | 'venue_code' | 'admin_manual';

export type CampaignStatus = 'draft' | 'active' | 'ended' | 'archived';
export type CampaignType =
  | 'cafe_trail'
  | 'restaurant_trail'
  | 'event_trail'
  | 'hidden_gems_trail'
  | 'family_weekend_trail'
  | 'premium_night_trail'
  | 'tourism_trail'
  | 'mixed';

export type ModerationStatus = 'pending' | 'approved' | 'removed';
export type ModerationContentType = 'report_note' | 'report_photo' | 'venue' | 'user' | 'plan';

export type Locale = 'ar' | 'en';

// ---------- Rows ----------

export interface User {
  id: string;
  display_name: string;
  avatar_url: string | null;
  city: string;
  language: Locale;
  /** Default privacy behavior for check-ins. Default: 'private'. */
  privacy_mode: Visibility;
  /** 0–100 trust score earned through confirmed-accurate reports. */
  scout_score: number;
  interests: VenueCategory[];
  created_at: string;
}

export interface Venue {
  id: string;
  name_ar: string;
  name_en: string;
  category: VenueCategory;
  description_ar: string;
  description_en: string;
  city: string;
  district: string;
  latitude: number;
  longitude: number;
  price_level: PriceLevel;
  family_friendly: boolean;
  indoor_outdoor: IndoorOutdoor;
  /** External reservation/booking link placeholder. */
  booking_url: string | null;
  /** Placeholder — real hours require partner data. */
  opening_hours: string | null;
  reservation_needed: boolean;
  /** True for all seeded sample data. Real data must be verified before flipping. */
  is_demo: boolean;
  created_at: string;
}

export interface VenueLiveReport {
  id: string;
  venue_id: string;
  user_id: string;
  crowd_level: CrowdLevel;
  queue_level: QueueLevel;
  parking_level: ParkingLevel;
  vibe_level: VibeLevel;
  worth_it: boolean;
  note: string | null;
  photo_url: string | null;
  visibility: Visibility;
  /** Reporter's scout score at submit time (denormalized for scoring). */
  reporter_scout_score: number;
  moderation_status: ModerationStatus;
  created_at: string;
}

/** A status update posted by the venue itself (weighted highest). */
export interface VenueStatusUpdate {
  id: string;
  venue_id: string;
  status: VenueStatus;
  message_ar: string | null;
  message_en: string | null;
  created_at: string;
}

export interface VenueLiveScore {
  venue_id: string;
  /** 0–100 how crowded (higher = more crowded). */
  crowd_score: number;
  /** 0–100 vibe quality. */
  vibe_score: number;
  /** 0–100 queue severity (higher = worse queue). */
  queue_score: number;
  /** 0–100 parking difficulty (higher = harder). */
  parking_score: number;
  /** 0–100 "worth going now" — the headline signal. */
  worth_now_score: number;
  /** 0–1 confidence based on signal volume + recency. */
  confidence: number;
  /** Count of raw signals inside the decay window. */
  signal_count: number;
  /** Internal status (admin sees this even when public display is suppressed). */
  status: VenueStatus;
  /** Status after privacy suppression — what non-admin users see. */
  public_status: VenueStatus;
  /** True when the privacy threshold suppressed public display. */
  suppressed: boolean;
  last_updated_at: string | null;
}

export interface Checkin {
  id: string;
  user_id: string;
  venue_id: string;
  visibility: Visibility;
  source: CheckinSource;
  created_at: string;
}

/** Privacy-safe public projection of a check-in. No identity, no coordinates. */
export interface AnonymizedCheckin {
  venue_id: string;
  /** Hour bucket (ISO, minutes zeroed) — never an exact timestamp. */
  period: string;
  source: CheckinSource;
}

export interface PassportCampaign {
  id: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  type: CampaignType;
  city: string;
  starts_at: string;
  ends_at: string;
  status: CampaignStatus;
  reward_description_ar: string;
  reward_description_en: string;
  /** Number of stops needed to complete (may be < stops.length). */
  required_stops: number;
  is_demo: boolean;
}

export interface PassportStop {
  id: string;
  campaign_id: string;
  venue_id: string;
  stamp_name_ar: string;
  stamp_name_en: string;
  sort_order: number;
}

export interface PassportProgress {
  id: string;
  campaign_id: string;
  user_id: string;
  joined_at: string;
  completed_at: string | null;
}

export interface PassportStamp {
  id: string;
  campaign_id: string;
  stop_id: string;
  venue_id: string;
  user_id: string;
  checkin_id: string | null;
  verification_method: StampVerificationMethod;
  created_at: string;
}

export interface Plan {
  id: string;
  creator_id: string;
  title: string;
  city: string;
  selected_venue_id: string | null;
  planned_for: string | null;
  notes: string | null;
  /** Unguessable token used in the share link. */
  share_token: string;
  created_at: string;
}

export interface PlanOption {
  id: string;
  plan_id: string;
  venue_id: string;
}

export interface PlanVote {
  id: string;
  plan_id: string;
  venue_id: string;
  user_id: string;
  created_at: string;
}

export interface PlanRsvp {
  id: string;
  plan_id: string;
  user_id: string;
  status: 'in' | 'out' | 'maybe';
  created_at: string;
}

export interface Reward {
  id: string;
  campaign_id: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  redemption_type: 'placeholder';
  status: 'draft' | 'active' | 'ended';
}

export interface ModerationFlag {
  id: string;
  content_type: ModerationContentType;
  content_id: string;
  reason: string;
  reporter_id: string | null;
  status: ModerationStatus;
  created_at: string;
}

export interface AnalyticsEventRow {
  id: string;
  user_id: string | null;
  event_name: string;
  properties: Record<string, unknown>;
  created_at: string;
}

// ---------- Small helpers ----------

export type Result<T> = { ok: true; value: T } | { ok: false; reason: string };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const err = <T = never>(reason: string): Result<T> => ({ ok: false, reason });
