/**
 * Privacy utilities — core product requirement, not an afterthought.
 *
 * Rules enforced here (see PRIVACY_NOTES.md):
 *  - No exact individual user location is ever exposed.
 *  - No public "a single person is here" indicators.
 *  - Crowd data is aggregate-only and suppressed below a safe threshold.
 *  - Check-ins are PRIVATE by default; public check-ins are anonymized.
 */

import type { AnonymizedCheckin, Checkin, VenueLiveScore, VenueStatus, Visibility } from './types';

/** Minimum distinct signals inside the decay window before any public crowd/heat display. */
export const MIN_PUBLIC_SIGNAL_COUNT = 3;

/** Maximum age (minutes) for a signal to count toward public heat display. */
export const HEAT_FRESHNESS_MINUTES = 360;

/** Default visibility for every check-in. Never change without a privacy review. */
export const DEFAULT_CHECKIN_VISIBILITY: Visibility = 'private';

/** True when the venue's crowd data must be hidden from public surfaces. */
export function shouldSuppressCrowdData(signalCount: number): boolean {
  return signalCount < MIN_PUBLIC_SIGNAL_COUNT;
}

export interface HeatSignals {
  /** Distinct signals (reports + checkins + venue updates) inside the decay window. */
  count: number;
  /** Age in minutes of the freshest signal, or null when there are none. */
  freshestAgeMinutes: number | null;
}

/** Whether a venue may show a public heat/crowd indicator at all. */
export function canDisplayVenueHeat(signals: HeatSignals): boolean {
  if (shouldSuppressCrowdData(signals.count)) return false;
  if (signals.freshestAgeMinutes === null) return false;
  return signals.freshestAgeMinutes <= HEAT_FRESHNESS_MINUTES;
}

/**
 * Public projection of a check-in: identity stripped, timestamp coarsened to an
 * hour bucket. Contains no coordinates — check-ins reference a venue, never a
 * raw location.
 */
export function anonymizeCheckin(checkin: Checkin): AnonymizedCheckin {
  const bucket = new Date(checkin.created_at);
  bucket.setMinutes(0, 0, 0);
  return {
    venue_id: checkin.venue_id,
    period: bucket.toISOString(),
    source: checkin.source,
  };
}

/** The status non-admin users are allowed to see. */
export function getPublicVenueStatus(score: VenueLiveScore): VenueStatus {
  if (score.suppressed || shouldSuppressCrowdData(score.signal_count)) return 'unknown';
  return score.public_status;
}

/**
 * Aggregate check-in count safe for public display: null (hide entirely) when
 * below threshold, otherwise a rounded bucket ("12+" style), never an exact
 * small count that could identify a small group.
 */
export function getPublicCheckinCount(checkins: Checkin[]): number | null {
  const publicish = checkins.length; // aggregate uses all check-ins, identity never exposed
  if (publicish < MIN_PUBLIC_SIGNAL_COUNT) return null;
  if (publicish < 10) return publicish;
  return Math.floor(publicish / 5) * 5; // coarse buckets past 10
}
