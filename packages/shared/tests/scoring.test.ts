import { describe, expect, it } from 'vitest';
import {
  calculateVenueLiveScore,
  recencyWeight,
  REPORT_HALF_LIFE_MINUTES,
  MAX_SIGNAL_AGE_MINUTES,
} from '../src/scoring';
import { MIN_PUBLIC_SIGNAL_COUNT } from '../src/privacy';
import type { CrowdLevel, ParkingLevel, QueueLevel, VenueLiveReport, VibeLevel } from '../src/types';
import { minutesAgo } from '../src/ids';

const NOW = new Date('2026-07-09T20:00:00.000Z');
const VENUE = 'ven_test';

let seq = 0;
function report(overrides: Partial<VenueLiveReport> & { ageMin?: number } = {}): VenueLiveReport {
  const { ageMin = 10, ...rest } = overrides;
  seq += 1;
  return {
    id: `rep_${seq}`,
    venue_id: VENUE,
    user_id: 'usr_x',
    crowd_level: 'moderate' as CrowdLevel,
    queue_level: 'none' as QueueLevel,
    parking_level: 'easy' as ParkingLevel,
    vibe_level: 4 as VibeLevel,
    worth_it: true,
    note: null,
    photo_url: null,
    visibility: 'public',
    reporter_scout_score: 0,
    moderation_status: 'approved',
    created_at: minutesAgo(NOW, ageMin),
    ...rest,
  };
}

function score(reports: VenueLiveReport[]) {
  return calculateVenueLiveScore({ venueId: VENUE, reports, checkins: [], venueUpdates: [], now: NOW });
}

describe('recencyWeight (report decay)', () => {
  it('is 1 for a fresh report and 0.5 at the half-life', () => {
    expect(recencyWeight(NOW, NOW)).toBe(1);
    expect(recencyWeight(minutesAgo(NOW, REPORT_HALF_LIFE_MINUTES), NOW)).toBeCloseTo(0.5, 5);
  });

  it('is 0 past the max signal age', () => {
    expect(recencyWeight(minutesAgo(NOW, MAX_SIGNAL_AGE_MINUTES), NOW)).toBe(0);
    expect(recencyWeight(minutesAgo(NOW, MAX_SIGNAL_AGE_MINUTES + 60), NOW)).toBe(0);
  });
});

describe('calculateVenueLiveScore', () => {
  it('returns unknown with zero confidence when there are no reports', () => {
    const s = score([]);
    expect(s.status).toBe('unknown');
    expect(s.public_status).toBe('unknown');
    expect(s.confidence).toBe(0);
    expect(s.worth_now_score).toBe(0);
    expect(s.signal_count).toBe(0);
  });

  it('gives a high worth score for recent positive reports', () => {
    const s = score([
      report({ ageMin: 5, vibe_level: 5, worth_it: true }),
      report({ ageMin: 15, vibe_level: 5, worth_it: true }),
      report({ ageMin: 25, vibe_level: 4, worth_it: true }),
      report({ ageMin: 40, vibe_level: 5, worth_it: true }),
    ]);
    expect(s.worth_now_score).toBeGreaterThan(70);
    expect(s.status).toBe('good_vibe');
    expect(s.public_status).toBe('good_vibe');
    expect(s.confidence).toBeGreaterThan(0.8);
  });

  it('decays old reports: same reports hours later have much lower confidence, then become unknown', () => {
    const freshReports = [report({ ageMin: 10 }), report({ ageMin: 20 }), report({ ageMin: 30 })];
    const staleReports = [report({ ageMin: 300 }), report({ ageMin: 310 }), report({ ageMin: 320 })];
    const veryOldReports = [report({ ageMin: 400 }), report({ ageMin: 420 }), report({ ageMin: 440 })];

    const fresh = score(freshReports);
    const stale = score(staleReports);
    const dead = score(veryOldReports);

    expect(stale.confidence).toBeLessThan(fresh.confidence / 3);
    expect(dead.status).toBe('unknown'); // past max age → no signal at all
    expect(dead.signal_count).toBe(0);
  });

  it('reduces the score for packed crowd + long queue vs the same venue when busy with no queue', () => {
    const heavy = score([
      report({ crowd_level: 'packed', queue_level: 'long', parking_level: 'hard', vibe_level: 4 }),
      report({ crowd_level: 'packed', queue_level: 'long', parking_level: 'hard', vibe_level: 4, ageMin: 20 }),
      report({ crowd_level: 'packed', queue_level: 'long', parking_level: 'hard', vibe_level: 4, ageMin: 30 }),
    ]);
    const smooth = score([
      report({ crowd_level: 'busy', queue_level: 'none', parking_level: 'easy', vibe_level: 4 }),
      report({ crowd_level: 'busy', queue_level: 'none', parking_level: 'easy', vibe_level: 4, ageMin: 20 }),
      report({ crowd_level: 'busy', queue_level: 'none', parking_level: 'easy', vibe_level: 4, ageMin: 30 }),
    ]);
    expect(heavy.worth_now_score).toBeLessThan(smooth.worth_now_score - 20);
    expect(heavy.queue_score).toBeGreaterThan(80);
    expect(heavy.status).toBe('packed');
  });

  it('lets a high vibe offset a moderate crowd', () => {
    const s = score([
      report({ crowd_level: 'busy', vibe_level: 5, queue_level: 'medium', worth_it: true }),
      report({ crowd_level: 'busy', vibe_level: 5, queue_level: 'medium', worth_it: true, ageMin: 20 }),
      report({ crowd_level: 'busy', vibe_level: 5, queue_level: 'short', worth_it: true, ageMin: 35 }),
    ]);
    expect(s.worth_now_score).toBeGreaterThanOrEqual(60);
    expect(s.status).not.toBe('not_worth_it');
  });

  it('suppresses public heat below the privacy signal threshold but keeps internal status', () => {
    const s = score([report({ ageMin: 5 }), report({ ageMin: 15 })]); // 2 < MIN_PUBLIC_SIGNAL_COUNT
    expect(s.signal_count).toBeLessThan(MIN_PUBLIC_SIGNAL_COUNT);
    expect(s.suppressed).toBe(true);
    expect(s.public_status).toBe('unknown');
    expect(s.status).not.toBe('unknown'); // admins still see the computed status
  });

  it('weights a trusted scout above an untrusted reporter', () => {
    // Same two conflicting reports; only the scout scores are swapped.
    const trustedSaysYes = score([
      report({ worth_it: true, vibe_level: 5, reporter_scout_score: 90 }),
      report({ worth_it: false, vibe_level: 1, reporter_scout_score: 0 }),
    ]);
    const trustedSaysNo = score([
      report({ worth_it: true, vibe_level: 5, reporter_scout_score: 0 }),
      report({ worth_it: false, vibe_level: 1, reporter_scout_score: 90 }),
    ]);
    // The trusted voice pulls the score its way in both directions.
    expect(trustedSaysYes.worth_now_score).toBeGreaterThan(trustedSaysNo.worth_now_score);
    expect(trustedSaysYes.status).not.toBe('not_worth_it');
    expect(trustedSaysNo.status).toBe('not_worth_it');

    const single = (scout: number, worth: boolean) =>
      calculateVenueLiveScore({
        venueId: VENUE,
        reports: [report({ reporter_scout_score: scout, worth_it: worth })],
        checkins: [],
        venueUpdates: [],
        now: NOW,
      });
    expect(single(90, true).confidence).toBeGreaterThan(single(0, true).confidence);
  });

  it('gives venue-confirmed updates extra weight (fresh update pins status)', () => {
    const s = calculateVenueLiveScore({
      venueId: VENUE,
      reports: [report({ crowd_level: 'quiet', vibe_level: 3, ageMin: 30 }), report({ crowd_level: 'quiet', vibe_level: 3, ageMin: 45 })],
      checkins: [],
      venueUpdates: [
        { id: 'u1', venue_id: VENUE, status: 'good_vibe', message_ar: null, message_en: null, created_at: minutesAgo(NOW, 5) },
      ],
      now: NOW,
    });
    expect(s.status).toBe('good_vibe');
    expect(s.signal_count).toBe(3);
    expect(s.public_status).toBe('good_vibe');
  });

  it('ignores reports removed by moderation', () => {
    const s = score([
      report({ moderation_status: 'removed' }),
      report({ moderation_status: 'removed', ageMin: 12 }),
      report({ moderation_status: 'removed', ageMin: 14 }),
    ]);
    expect(s.status).toBe('unknown');
    expect(s.signal_count).toBe(0);
  });
});
