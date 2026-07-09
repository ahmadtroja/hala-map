import { describe, expect, it } from 'vitest';
import {
  calculateCampaignProgress,
  collectStamp,
  completeCampaign,
  generateShareCardPayload,
  joinPassportCampaign,
  verifyStampEligibility,
} from '../src/passport';
import type { Checkin, PassportCampaign, PassportProgress, PassportStamp, PassportStop } from '../src/types';
import { SEED_CAMPAIGNS } from '../src/seed/campaigns';
import { WainMockDb } from '../src/db/mockDb';

const NOW = new Date('2026-07-09T20:00:00.000Z');
const USER = 'usr_demo';

const campaign: PassportCampaign = {
  id: 'camp_t',
  title_ar: 'جواز اختبار',
  title_en: 'Test Passport',
  description_ar: '',
  description_en: '',
  type: 'mixed',
  city: 'riyadh',
  starts_at: '2026-01-01T00:00:00.000Z',
  ends_at: '2026-12-31T00:00:00.000Z',
  status: 'active',
  reward_description_ar: '',
  reward_description_en: '',
  required_stops: 2,
  is_demo: true,
};

const stops: PassportStop[] = [
  { id: 'stop_a', campaign_id: 'camp_t', venue_id: 'ven_1', stamp_name_ar: 'أ', stamp_name_en: 'A', sort_order: 1 },
  { id: 'stop_b', campaign_id: 'camp_t', venue_id: 'ven_2', stamp_name_ar: 'ب', stamp_name_en: 'B', sort_order: 2 },
];

const checkinAt = (venueId: string): Checkin => ({
  id: `chk_${venueId}`,
  user_id: USER,
  venue_id: venueId,
  visibility: 'private',
  source: 'qr',
  created_at: NOW.toISOString(),
});

function join(): PassportProgress {
  const r = joinPassportCampaign({ campaign, existingProgress: [], userId: USER, now: NOW });
  if (!r.ok) throw new Error(r.reason);
  return r.value;
}

describe('joinPassportCampaign', () => {
  it('lets a user join an active campaign', () => {
    const r = joinPassportCampaign({ campaign, existingProgress: [], userId: USER, now: NOW });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.campaign_id).toBe('camp_t');
      expect(r.value.completed_at).toBeNull();
    }
  });

  it('rejects a duplicate join', () => {
    const progress = join();
    const r = joinPassportCampaign({ campaign, existingProgress: [progress], userId: USER, now: NOW });
    expect(r).toEqual({ ok: false, reason: 'already_joined' });
  });

  it('rejects joining an ended campaign', () => {
    const ended = { ...campaign, status: 'ended' as const };
    expect(joinPassportCampaign({ campaign: ended, existingProgress: [], userId: USER, now: NOW }).ok).toBe(false);
  });
});

describe('collectStamp / verifyStampEligibility', () => {
  const base = (overrides = {}) => ({
    campaign,
    stop: stops[0]!,
    userId: USER,
    checkin: checkinAt('ven_1'),
    existingStamps: [] as PassportStamp[],
    progress: join(),
    verificationMethod: 'qr_code' as const,
    now: NOW,
    ...overrides,
  });

  it('collects a stamp after a valid check-in', () => {
    const r = collectStamp(base());
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.stop_id).toBe('stop_a');
      expect(r.value.checkin_id).toBe('chk_ven_1');
      expect(r.value.verification_method).toBe('qr_code');
    }
  });

  it('rejects a duplicate stamp for the same stop', () => {
    const first = collectStamp(base());
    expect(first.ok).toBe(true);
    const second = collectStamp(base({ existingStamps: first.ok ? [first.value] : [] }));
    expect(second).toEqual({ ok: false, reason: 'duplicate_stamp' });
  });

  it('requires joining before stamping', () => {
    const r = verifyStampEligibility(base({ progress: null }));
    expect(r).toEqual({ ok: false, reason: 'not_joined' });
  });

  it('requires a check-in at the right venue', () => {
    expect(verifyStampEligibility(base({ checkin: null }))).toEqual({ ok: false, reason: 'checkin_required' });
    expect(verifyStampEligibility(base({ checkin: checkinAt('ven_other') }))).toEqual({ ok: false, reason: 'checkin_venue_mismatch' });
  });

  it('blocks stamps on an expired campaign unless admin override is set', () => {
    const expired = { ...campaign, ends_at: '2026-01-02T00:00:00.000Z' };
    const blocked = collectStamp(base({ campaign: expired }));
    expect(blocked).toEqual({ ok: false, reason: 'campaign_expired' });

    const overridden = collectStamp(base({ campaign: expired, adminOverride: true }));
    expect(overridden.ok).toBe(true);
  });

  it('admin manual verification works without a check-in but only with admin override', () => {
    expect(collectStamp(base({ checkin: null, verificationMethod: 'admin_manual' })).ok).toBe(false);
    expect(collectStamp(base({ checkin: null, verificationMethod: 'admin_manual', adminOverride: true })).ok).toBe(true);
  });
});

describe('campaign progress & completion', () => {
  it('completes after all required stops are stamped', () => {
    const progress = join();
    const s1 = collectStamp({ campaign, stop: stops[0]!, userId: USER, checkin: checkinAt('ven_1'), existingStamps: [], progress, verificationMethod: 'qr_code', now: NOW });
    expect(s1.ok).toBe(true);
    const stamps = s1.ok ? [s1.value] : [];

    const mid = calculateCampaignProgress({ campaign, stops, stamps, userId: USER });
    expect(mid.collectedStops).toBe(1);
    expect(mid.isComplete).toBe(false);
    expect(completeCampaign({ campaign, stops, stamps, progress, now: NOW }).ok).toBe(false);

    const s2 = collectStamp({ campaign, stop: stops[1]!, userId: USER, checkin: checkinAt('ven_2'), existingStamps: stamps, progress, verificationMethod: 'gps_proximity', now: NOW });
    expect(s2.ok).toBe(true);
    if (s2.ok) stamps.push(s2.value);

    const done = calculateCampaignProgress({ campaign, stops, stamps, userId: USER });
    expect(done.isComplete).toBe(true);
    expect(done.percent).toBe(100);

    const completed = completeCampaign({ campaign, stops, stamps, progress, now: NOW });
    expect(completed.ok).toBe(true);
    if (completed.ok) expect(completed.value.completed_at).toBe(NOW.toISOString());
  });

  it('required_stops below total stops completes early', () => {
    const partial = { ...campaign, required_stops: 1 };
    const progress = join();
    const s1 = collectStamp({ campaign: partial, stop: stops[0]!, userId: USER, checkin: checkinAt('ven_1'), existingStamps: [], progress: { ...progress, campaign_id: partial.id }, verificationMethod: 'qr_code', now: NOW });
    expect(s1.ok).toBe(true);
    const summary = calculateCampaignProgress({ campaign: partial, stops, stamps: s1.ok ? [s1.value] : [], userId: USER });
    expect(summary.isComplete).toBe(true);
  });
});

describe('demo marking & integration through the data layer', () => {
  it('all seeded campaigns are clearly marked as demo', () => {
    expect(SEED_CAMPAIGNS.length).toBeGreaterThan(0);
    expect(SEED_CAMPAIGNS.every((c) => c.is_demo)).toBe(true);
  });

  it('full loop via mock db: join → stamp at each stop → campaign completes', async () => {
    const db = new WainMockDb(NOW);
    const joinResult = await db.joinCampaign('camp_tourism', USER, NOW);
    expect(joinResult.ok).toBe(true);

    const tourStops = await db.listStops('camp_tourism');
    expect(tourStops.length).toBe(2);

    let completed = false;
    for (const stop of tourStops) {
      const r = await db.collectStampAtStop({ campaignId: 'camp_tourism', stopId: stop.id, userId: USER, method: 'qr_code', now: NOW });
      expect(r.ok).toBe(true);
      if (r.ok) completed = r.value.completed;
    }
    expect(completed).toBe(true);
    const progress = await db.getProgress('camp_tourism', USER);
    expect(progress?.completed_at).not.toBeNull();

    // Duplicate stamp attempt is rejected.
    const dup = await db.collectStampAtStop({ campaignId: 'camp_tourism', stopId: tourStops[0]!.id, userId: USER, now: NOW });
    expect(dup).toEqual({ ok: false, reason: 'duplicate_stamp' });

    // Ended demo campaign blocks joining and stamping.
    const endedJoin = await db.joinCampaign('camp_event_season', USER, NOW);
    expect(endedJoin.ok).toBe(false);
  });
});

describe('generateShareCardPayload', () => {
  it('wraps payloads with app branding and no location data', () => {
    const card = generateShareCardPayload({
      kind: 'stamp_unlocked',
      stampNameAr: 'ختم الدرعية',
      stampNameEn: 'Diriyah Stamp',
      campaignTitleAr: 'جواز الرياض الليلي',
      campaignTitleEn: 'Riyadh Night Passport',
      headlineAr: 'تم فتح الختم',
      headlineEn: 'Stamp unlocked',
    });
    expect(card.appName).toContain('Wain');
    expect(card.appTagline).toBe('وين نروح الليلة؟');
    expect(JSON.stringify(card)).not.toMatch(/latitude|longitude|user_id/);
  });
});
