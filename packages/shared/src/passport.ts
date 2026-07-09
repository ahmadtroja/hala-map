/**
 * Passport engine — join campaigns, collect stamps, complete trails.
 * Pure functions over data rows; persistence lives in the data layer.
 */

import type {
  Checkin,
  PassportCampaign,
  PassportProgress,
  PassportStamp,
  PassportStop,
  Result,
  StampVerificationMethod,
} from './types';
import { err, ok } from './types';
import { uid } from './ids';

// ---------- Join ----------

export interface JoinCampaignInput {
  campaign: PassportCampaign;
  existingProgress: PassportProgress[];
  userId: string;
  now: Date;
}

export function joinPassportCampaign(input: JoinCampaignInput): Result<PassportProgress> {
  const { campaign, existingProgress, userId, now } = input;
  if (campaign.status !== 'active') return err('campaign_not_active');
  if (now.getTime() > new Date(campaign.ends_at).getTime()) return err('campaign_ended');
  const already = existingProgress.some((p) => p.campaign_id === campaign.id && p.user_id === userId);
  if (already) return err('already_joined');
  return ok({
    id: uid('prog'),
    campaign_id: campaign.id,
    user_id: userId,
    joined_at: now.toISOString(),
    completed_at: null,
  });
}

// ---------- Stamp eligibility & collection ----------

export interface StampEligibilityInput {
  campaign: PassportCampaign;
  stop: PassportStop;
  userId: string;
  /** The check-in backing this stamp. Required unless admin manual verification. */
  checkin: Checkin | null;
  existingStamps: PassportStamp[];
  progress: PassportProgress | null;
  verificationMethod: StampVerificationMethod;
  /** Admin can stamp past expiry / without a check-in (manual verification). */
  adminOverride?: boolean;
  now: Date;
}

export function verifyStampEligibility(input: StampEligibilityInput): Result<true> {
  const { campaign, stop, userId, checkin, existingStamps, progress, verificationMethod, adminOverride, now } = input;

  if (stop.campaign_id !== campaign.id) return err('stop_not_in_campaign');
  if (!progress || progress.user_id !== userId || progress.campaign_id !== campaign.id) {
    return err('not_joined');
  }

  const expired =
    campaign.status !== 'active' || now.getTime() > new Date(campaign.ends_at).getTime();
  if (expired && !adminOverride) return err('campaign_expired');

  const duplicate = existingStamps.some(
    (s) => s.user_id === userId && s.campaign_id === campaign.id && s.stop_id === stop.id,
  );
  if (duplicate) return err('duplicate_stamp');

  if (verificationMethod === 'admin_manual') {
    if (!adminOverride) return err('admin_verification_requires_admin');
    return ok(true);
  }

  // GPS proximity / QR / venue-code all require a check-in at the stop's venue.
  if (!checkin) return err('checkin_required');
  if (checkin.user_id !== userId) return err('checkin_user_mismatch');
  if (checkin.venue_id !== stop.venue_id) return err('checkin_venue_mismatch');
  // Placeholder for real validation: GPS distance / QR signature / rotating venue code.
  return ok(true);
}

export function collectStamp(input: StampEligibilityInput): Result<PassportStamp> {
  const eligible = verifyStampEligibility(input);
  if (!eligible.ok) return err(eligible.reason);
  return ok({
    id: uid('stamp'),
    campaign_id: input.campaign.id,
    stop_id: input.stop.id,
    venue_id: input.stop.venue_id,
    user_id: input.userId,
    checkin_id: input.checkin?.id ?? null,
    verification_method: input.verificationMethod,
    created_at: input.now.toISOString(),
  });
}

// ---------- Progress & completion ----------

export interface CampaignProgressSummary {
  campaignId: string;
  userId: string;
  collectedStops: number;
  totalStops: number;
  requiredStops: number;
  percent: number;
  isComplete: boolean;
  remainingStopIds: string[];
}

export function calculateCampaignProgress(input: {
  campaign: PassportCampaign;
  stops: PassportStop[];
  stamps: PassportStamp[];
  userId: string;
}): CampaignProgressSummary {
  const { campaign, userId } = input;
  const stops = input.stops.filter((s) => s.campaign_id === campaign.id);
  const stampedStopIds = new Set(
    input.stamps
      .filter((s) => s.campaign_id === campaign.id && s.user_id === userId)
      .map((s) => s.stop_id),
  );
  const collected = stops.filter((s) => stampedStopIds.has(s.id)).length;
  const required = Math.min(campaign.required_stops || stops.length, stops.length);
  return {
    campaignId: campaign.id,
    userId,
    collectedStops: collected,
    totalStops: stops.length,
    requiredStops: required,
    percent: required === 0 ? 0 : Math.min(100, Math.round((collected / required) * 100)),
    isComplete: required > 0 && collected >= required,
    remainingStopIds: stops.filter((s) => !stampedStopIds.has(s.id)).map((s) => s.id),
  };
}

export function completeCampaign(input: {
  campaign: PassportCampaign;
  stops: PassportStop[];
  stamps: PassportStamp[];
  progress: PassportProgress;
  now: Date;
}): Result<PassportProgress> {
  const { campaign, progress, now } = input;
  if (progress.completed_at) return err('already_completed');
  const summary = calculateCampaignProgress({
    campaign,
    stops: input.stops,
    stamps: input.stamps,
    userId: progress.user_id,
  });
  if (!summary.isComplete) return err('required_stops_not_met');
  return ok({ ...progress, completed_at: now.toISOString() });
}

// ---------- Share cards ----------

export type ShareCardPayload =
  | { kind: 'venue_status'; venueNameAr: string; venueNameEn: string; statusLabelAr: string; statusLabelEn: string; worthNowScore: number; headlineAr: string; headlineEn: string }
  | { kind: 'venue_alive'; venueNameAr: string; venueNameEn: string; headlineAr: string; headlineEn: string }
  | { kind: 'queue_long'; venueNameAr: string; venueNameEn: string; headlineAr: string; headlineEn: string }
  | { kind: 'passport_progress'; campaignTitleAr: string; campaignTitleEn: string; collected: number; required: number; percent: number; headlineAr: string; headlineEn: string }
  | { kind: 'stamp_unlocked'; stampNameAr: string; stampNameEn: string; campaignTitleAr: string; campaignTitleEn: string; headlineAr: string; headlineEn: string }
  | { kind: 'trail_completed'; campaignTitleAr: string; campaignTitleEn: string; headlineAr: string; headlineEn: string }
  | { kind: 'friend_vote'; planTitle: string; shareUrl: string; headlineAr: string; headlineEn: string }
  | { kind: 'leaderboard'; userName: string; rank: number; stamps: number; headlineAr: string; headlineEn: string };

/**
 * Builds the data payload a share-card renderer needs (9:16 story ratio,
 * Snapchat / IG Stories / TikTok screenshot / WhatsApp friendly).
 * Contains NO user location and NO exact timestamps.
 */
export function generateShareCardPayload(payload: ShareCardPayload): ShareCardPayload & { appName: string; appTagline: string } {
  return { ...payload, appName: 'وين | Wain', appTagline: 'وين نروح الليلة؟' };
}
