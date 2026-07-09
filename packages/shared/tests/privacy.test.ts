import { describe, expect, it } from 'vitest';
import {
  anonymizeCheckin,
  canDisplayVenueHeat,
  DEFAULT_CHECKIN_VISIBILITY,
  getPublicCheckinCount,
  getPublicVenueStatus,
  MIN_PUBLIC_SIGNAL_COUNT,
  shouldSuppressCrowdData,
} from '../src/privacy';
import { WainMockDb } from '../src/db/mockDb';
import type { Checkin, VenueLiveScore } from '../src/types';

const NOW = new Date('2026-07-09T20:00:00.000Z');

const checkin: Checkin = {
  id: 'chk_1',
  user_id: 'usr_secret',
  venue_id: 'ven_1',
  visibility: 'public',
  source: 'gps',
  created_at: '2026-07-09T20:37:41.123Z',
};

describe('crowd data suppression thresholds', () => {
  it('suppresses below the minimum signal count', () => {
    expect(shouldSuppressCrowdData(0)).toBe(true);
    expect(shouldSuppressCrowdData(MIN_PUBLIC_SIGNAL_COUNT - 1)).toBe(true);
    expect(shouldSuppressCrowdData(MIN_PUBLIC_SIGNAL_COUNT)).toBe(false);
  });

  it('canDisplayVenueHeat requires enough fresh signals', () => {
    expect(canDisplayVenueHeat({ count: 5, freshestAgeMinutes: 30 })).toBe(true);
    expect(canDisplayVenueHeat({ count: 2, freshestAgeMinutes: 5 })).toBe(false); // too few
    expect(canDisplayVenueHeat({ count: 5, freshestAgeMinutes: 999 })).toBe(false); // too stale
    expect(canDisplayVenueHeat({ count: 5, freshestAgeMinutes: null })).toBe(false);
  });

  it('public check-in counts hide small groups and coarsen large ones', () => {
    const make = (n: number): Checkin[] => Array.from({ length: n }, (_, i) => ({ ...checkin, id: `c${i}` }));
    expect(getPublicCheckinCount(make(0))).toBeNull();
    expect(getPublicCheckinCount(make(2))).toBeNull(); // never expose a small group
    expect(getPublicCheckinCount(make(5))).toBe(5);
    expect(getPublicCheckinCount(make(13))).toBe(10); // coarse bucket
  });
});

describe('anonymizeCheckin', () => {
  it('strips identity and coarsens the timestamp to an hour bucket', () => {
    const anon = anonymizeCheckin(checkin);
    expect(anon).toEqual({ venue_id: 'ven_1', period: '2026-07-09T20:00:00.000Z', source: 'gps' });
    expect(JSON.stringify(anon)).not.toContain('usr_secret');
    expect(Object.keys(anon)).not.toContain('user_id');
  });

  it('never contains coordinates', () => {
    expect(JSON.stringify(anonymizeCheckin(checkin))).not.toMatch(/latitude|longitude|lat|lng/);
  });
});

describe('getPublicVenueStatus', () => {
  const base: VenueLiveScore = {
    venue_id: 'ven_1',
    crowd_score: 70,
    vibe_score: 80,
    queue_score: 20,
    parking_score: 10,
    worth_now_score: 75,
    confidence: 0.9,
    signal_count: 5,
    status: 'busy',
    public_status: 'busy',
    suppressed: false,
    last_updated_at: NOW.toISOString(),
  };

  it('passes through when above threshold', () => {
    expect(getPublicVenueStatus(base)).toBe('busy');
  });

  it('returns unknown when suppressed or below threshold', () => {
    expect(getPublicVenueStatus({ ...base, suppressed: true, public_status: 'unknown' })).toBe('unknown');
    expect(getPublicVenueStatus({ ...base, signal_count: 1 })).toBe('unknown');
  });
});

describe('privacy-safe defaults through the data layer', () => {
  it('check-ins default to private', async () => {
    expect(DEFAULT_CHECKIN_VISIBILITY).toBe('private');
    const db = new WainMockDb(NOW);
    const c = await db.createCheckin({ userId: 'usr_demo', venueId: 'ven_cafe_olaya' });
    expect(c.visibility).toBe('private');
  });

  it('venue check-in aggregate hides small groups', async () => {
    const db = new WainMockDb(NOW);
    // Seeded: ven_cafe_hittin has 2 check-ins → below threshold → hidden.
    expect(await db.getVenueCheckinAggregate('ven_cafe_hittin')).toBeNull();
    await db.createCheckin({ userId: 'usr_demo', venueId: 'ven_cafe_hittin' });
    expect(await db.getVenueCheckinAggregate('ven_cafe_hittin')).toBe(3);
  });

  it('a venue with under-threshold signals shows unknown publicly (seeded book café)', async () => {
    const db = new WainMockDb(NOW);
    const s = await db.getVenueScore('ven_gem_bookcafe', NOW);
    expect(s.signal_count).toBeLessThan(MIN_PUBLIC_SIGNAL_COUNT);
    expect(s.suppressed).toBe(true);
    expect(getPublicVenueStatus(s)).toBe('unknown');
  });
});

describe('seed data safety', () => {
  it('loads seed data with every record demo-flagged and located in Riyadh', async () => {
    const db = new WainMockDb(NOW);
    const venues = await db.listVenues();
    expect(venues.length).toBeGreaterThanOrEqual(20);
    expect(venues.length).toBeLessThanOrEqual(30);
    expect(venues.every((v) => v.is_demo)).toBe(true);
    expect(venues.every((v) => v.city === 'riyadh')).toBe(true);
    // Plausible Riyadh bounding box — also guards against residential precision claims.
    expect(venues.every((v) => v.latitude > 24.4 && v.latitude < 25.1 && v.longitude > 46.4 && v.longitude < 47.0)).toBe(true);
    // Demo venues must be labeled in both languages.
    expect(venues.every((v) => v.name_ar.includes('تجريبي') && v.name_en.toLowerCase().includes('demo'))).toBe(true);
  });
});
