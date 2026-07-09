/**
 * Live venue scoring — the heart of "يستاهل الروحة؟ / Worth going now?".
 *
 * Design goals (see EXECUTION_PLAN.md §2 and ASSUMPTIONS.md #18–20):
 *  - Recent reports matter more than old ones (exponential decay, 90-min half-life).
 *  - Long queues and hard parking penalize the score.
 *  - Strong vibe boosts it and can offset a moderate crowd.
 *  - Trusted scouts (scout_score) and venue-confirmed updates weigh more.
 *  - Confidence reflects signal volume × recency; sparse data → "unknown".
 *  - Public display is suppressed below the privacy threshold (privacy.ts).
 */

import type {
  Checkin,
  CrowdLevel,
  ParkingLevel,
  QueueLevel,
  VenueLiveReport,
  VenueLiveScore,
  VenueStatus,
  VenueStatusUpdate,
} from './types';
import { MIN_PUBLIC_SIGNAL_COUNT } from './privacy';

// ---------- Tunables ----------

/** Minutes for a report's weight to halve. Evening signals go stale fast. */
export const REPORT_HALF_LIFE_MINUTES = 90;
/** Signals older than this contribute nothing. */
export const MAX_SIGNAL_AGE_MINUTES = 360;
/** Total effective weight below this → status "unknown". */
export const MIN_EFFECTIVE_WEIGHT = 0.35;
/** Effective weight at which confidence saturates to 1. */
export const CONFIDENCE_SATURATION_WEIGHT = 3;
/** Multiplier for venue-confirmed status updates. */
export const VENUE_CONFIRMED_WEIGHT = 2.5;
/** Checkins are weak signals: they prove presence, not vibe. */
export const CHECKIN_WEIGHT = 0.5;

// ---------- Level maps ----------

/** How crowded (0–100, higher = more crowded). */
const CROWD_PCT: Record<CrowdLevel, number> = { quiet: 15, moderate: 45, busy: 70, packed: 95 };
/** How much the crowd level contributes to "worth going" energy — busy is fun, packed is a wall. */
const CROWD_ENERGY: Record<CrowdLevel, number> = { quiet: 35, moderate: 70, busy: 85, packed: 55 };
const QUEUE_SEVERITY: Record<QueueLevel, number> = { none: 0, short: 20, medium: 50, long: 100 };
const QUEUE_PENALTY: Record<QueueLevel, number> = { none: 0, short: 8, medium: 18, long: 35 };
const PARKING_SEVERITY: Record<ParkingLevel, number> = { easy: 0, moderate: 50, hard: 100 };
const PARKING_PENALTY: Record<ParkingLevel, number> = { easy: 0, moderate: 7, hard: 18 };
/** Worth implied by a venue-confirmed status. */
const STATUS_IMPLIED_WORTH: Partial<Record<VenueStatus, number>> = {
  good_vibe: 85,
  busy: 70,
  packed: 55,
  quiet: 45,
  not_worth_it: 10,
};

// ---------- Helpers ----------

const clamp = (n: number, lo = 0, hi = 100): number => Math.min(hi, Math.max(lo, n));

/** Exponential recency decay: 1.0 now → 0.5 at half-life → 0 past MAX_SIGNAL_AGE. */
export function recencyWeight(createdAt: string | Date, now: Date): number {
  const created = typeof createdAt === 'string' ? new Date(createdAt) : createdAt;
  const ageMinutes = (now.getTime() - created.getTime()) / 60_000;
  if (ageMinutes < 0) return 1; // clock skew tolerance
  if (ageMinutes >= MAX_SIGNAL_AGE_MINUTES) return 0;
  return Math.pow(2, -ageMinutes / REPORT_HALF_LIFE_MINUTES);
}

/** Trusted scout weighting: scout_score 0 → 1×, 100 → 2×. */
export function trustWeight(scoutScore: number): number {
  return 1 + clamp(scoutScore, 0, 100) / 100;
}

interface WeightedValue {
  value: number;
  weight: number;
}

function weightedMean(values: WeightedValue[]): number | null {
  const total = values.reduce((s, v) => s + v.weight, 0);
  if (total <= 0) return null;
  return values.reduce((s, v) => s + v.value * v.weight, 0) / total;
}

// ---------- Main entry point ----------

export interface CalculateVenueLiveScoreInput {
  venueId: string;
  reports: VenueLiveReport[];
  checkins: Checkin[];
  venueUpdates: VenueStatusUpdate[];
  now: Date;
}

export function calculateVenueLiveScore(input: CalculateVenueLiveScoreInput): VenueLiveScore {
  const { venueId, now } = input;

  // Only signals for this venue, still inside the decay window, not moderated away.
  const reports = input.reports.filter(
    (r) => r.venue_id === venueId && r.moderation_status !== 'removed' && recencyWeight(r.created_at, now) > 0,
  );
  const checkins = input.checkins.filter(
    (c) => c.venue_id === venueId && recencyWeight(c.created_at, now) > 0,
  );
  const venueUpdates = input.venueUpdates.filter(
    (u) => u.venue_id === venueId && recencyWeight(u.created_at, now) > 0,
  );

  const signalCount = reports.length + checkins.length + venueUpdates.length;

  const reportWeights = reports.map((r) => ({
    report: r,
    weight: recencyWeight(r.created_at, now) * trustWeight(r.reporter_scout_score),
  }));
  const checkinWeight = checkins.reduce((s, c) => s + recencyWeight(c.created_at, now) * CHECKIN_WEIGHT, 0);
  const updateWeights = venueUpdates.map((u) => ({
    update: u,
    weight: recencyWeight(u.created_at, now) * VENUE_CONFIRMED_WEIGHT,
  }));

  const effectiveWeight =
    reportWeights.reduce((s, r) => s + r.weight, 0) +
    checkinWeight +
    updateWeights.reduce((s, u) => s + u.weight, 0);

  const empty: VenueLiveScore = {
    venue_id: venueId,
    crowd_score: 0,
    vibe_score: 0,
    queue_score: 0,
    parking_score: 0,
    worth_now_score: 0,
    confidence: 0,
    signal_count: signalCount,
    status: 'unknown',
    public_status: 'unknown',
    suppressed: false,
    last_updated_at: null,
  };

  // Too sparse / too stale → unknown. Never fabricate a status from thin data.
  if (signalCount === 0 || effectiveWeight < MIN_EFFECTIVE_WEIGHT) {
    return { ...empty, confidence: Math.min(1, effectiveWeight / CONFIDENCE_SATURATION_WEIGHT) };
  }

  const crowdScore =
    weightedMean(reportWeights.map((r) => ({ value: CROWD_PCT[r.report.crowd_level], weight: r.weight }))) ?? 0;
  const crowdEnergy =
    weightedMean(reportWeights.map((r) => ({ value: CROWD_ENERGY[r.report.crowd_level], weight: r.weight }))) ?? 60;
  const vibeScore =
    weightedMean(reportWeights.map((r) => ({ value: r.report.vibe_level * 20, weight: r.weight }))) ?? 0;
  const queueScore =
    weightedMean(reportWeights.map((r) => ({ value: QUEUE_SEVERITY[r.report.queue_level], weight: r.weight }))) ?? 0;
  const parkingScore =
    weightedMean(reportWeights.map((r) => ({ value: PARKING_SEVERITY[r.report.parking_level], weight: r.weight }))) ?? 0;
  const queuePenalty =
    weightedMean(reportWeights.map((r) => ({ value: QUEUE_PENALTY[r.report.queue_level], weight: r.weight }))) ?? 0;
  const parkingPenalty =
    weightedMean(reportWeights.map((r) => ({ value: PARKING_PENALTY[r.report.parking_level], weight: r.weight }))) ?? 0;

  // "Worth it" votes from users + implied worth from venue-confirmed updates.
  const worthSignals: WeightedValue[] = [
    ...reportWeights.map((r) => ({ value: r.report.worth_it ? 100 : 0, weight: r.weight })),
    ...updateWeights
      .filter((u) => STATUS_IMPLIED_WORTH[u.update.status] !== undefined)
      .map((u) => ({ value: STATUS_IMPLIED_WORTH[u.update.status] as number, weight: u.weight })),
  ];
  const worthSignal = weightedMean(worthSignals);

  const hasVibeData = reportWeights.length > 0;
  const worthNowScore =
    worthSignal === null && !hasVibeData
      ? 0
      : clamp(
          0.45 * (worthSignal ?? 50) + 0.35 * vibeScore + 0.2 * crowdEnergy - queuePenalty - parkingPenalty,
        );

  const confidence = Math.min(1, effectiveWeight / CONFIDENCE_SATURATION_WEIGHT);

  // Internal status. Venue-confirmed updates pin the crowd-style status when fresh.
  const freshestUpdate = updateWeights.sort((a, b) => b.weight - a.weight)[0];
  let status: VenueStatus;
  // "Not worth it" reflects what visitors actually voted, not composite
  // penalties — a packed-but-loved venue stays "packed" with a low worth score.
  if (worthSignal !== null && worthSignal < 40) {
    status = 'not_worth_it';
  } else if (freshestUpdate && freshestUpdate.weight >= 1) {
    status = freshestUpdate.update.status;
  } else if (crowdScore >= 85) {
    status = 'packed';
  } else if (crowdScore >= 60) {
    status = 'busy';
  } else if (vibeScore >= 60) {
    status = 'good_vibe';
  } else {
    status = 'quiet';
  }

  // Privacy: below the aggregation threshold the public sees "unknown".
  const suppressed = signalCount < MIN_PUBLIC_SIGNAL_COUNT;
  const publicStatus: VenueStatus = suppressed ? 'unknown' : status;

  const newest = [
    ...reports.map((r) => r.created_at),
    ...checkins.map((c) => c.created_at),
    ...venueUpdates.map((u) => u.created_at),
  ].sort();

  return {
    venue_id: venueId,
    crowd_score: Math.round(crowdScore),
    vibe_score: Math.round(vibeScore),
    queue_score: Math.round(queueScore),
    parking_score: Math.round(parkingScore),
    worth_now_score: Math.round(worthNowScore),
    confidence: Number(confidence.toFixed(2)),
    signal_count: signalCount,
    status,
    public_status: publicStatus,
    suppressed,
    last_updated_at: newest[newest.length - 1] ?? null,
  };
}
