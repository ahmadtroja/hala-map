/**
 * Typed in-memory data layer — stands in for Supabase/Postgres in the MVP.
 *
 * Methods are async and shaped like the future service boundary so swapping in
 * a real client (supabase-js against /supabase/migrations) does not touch
 * product code. Seeded with clearly-labeled demo data.
 */

import type {
  AnalyticsEventRow,
  Checkin,
  CheckinSource,
  CrowdLevel,
  ModerationContentType,
  ModerationFlag,
  ModerationStatus,
  ParkingLevel,
  PassportCampaign,
  PassportProgress,
  PassportStamp,
  PassportStop,
  Plan,
  PlanOption,
  PlanRsvp,
  PlanVote,
  QueueLevel,
  Result,
  Reward,
  StampVerificationMethod,
  User,
  Venue,
  VenueLiveReport,
  VenueLiveScore,
  VenueStatus,
  VenueStatusUpdate,
  VibeLevel,
  Visibility,
} from '../types';
import { err, ok } from '../types';
import { calculateVenueLiveScore } from '../scoring';
import {
  calculateCampaignProgress,
  collectStamp,
  completeCampaign,
  joinPassportCampaign,
  type CampaignProgressSummary,
} from '../passport';
import { DEFAULT_CHECKIN_VISIBILITY, getPublicCheckinCount } from '../privacy';
import { ANALYTICS_EVENTS, InMemoryAnalyticsClient, type AnalyticsClient } from '../analytics';
import { uid, shareToken } from '../ids';
import { SEED_VENUES } from '../seed/venues';
import { SEED_CAMPAIGNS, SEED_REWARDS, SEED_STOPS, SEED_USERS } from '../seed/campaigns';
import { generateDemoCheckins, generateDemoReports, generateDemoVenueUpdates } from '../seed/demoActivity';

export interface SubmitReportInput {
  venueId: string;
  userId: string;
  crowd: CrowdLevel;
  queue: QueueLevel;
  parking: ParkingLevel;
  vibe: VibeLevel;
  worthIt: boolean;
  note?: string | null;
  photoUrl?: string | null;
}

export interface CreatePlanInput {
  creatorId: string;
  title: string;
  venueIds: string[];
  plannedFor?: string | null;
  notes?: string | null;
}

export interface PlanDetail {
  plan: Plan;
  options: Array<{ option: PlanOption; venue: Venue; votes: number }>;
  rsvps: PlanRsvp[];
  totalVotes: number;
}

export class WainMockDb {
  users: User[] = [];
  venues: Venue[] = [];
  reports: VenueLiveReport[] = [];
  checkins: Checkin[] = [];
  venueUpdates: VenueStatusUpdate[] = [];
  campaigns: PassportCampaign[] = [];
  stops: PassportStop[] = [];
  progress: PassportProgress[] = [];
  stamps: PassportStamp[] = [];
  plans: Plan[] = [];
  planOptions: PlanOption[] = [];
  planVotes: PlanVote[] = [];
  planRsvps: PlanRsvp[] = [];
  rewards: Reward[] = [];
  moderationFlags: ModerationFlag[] = [];
  savedVenues: Array<{ user_id: string; venue_id: string }> = [];
  deletionRequests: Array<{ user_id: string; requested_at: string }> = [];
  readonly analytics: InMemoryAnalyticsClient;

  constructor(now: Date = new Date(), analytics?: InMemoryAnalyticsClient) {
    this.analytics = analytics ?? new InMemoryAnalyticsClient();
    this.users = [...SEED_USERS];
    this.venues = [...SEED_VENUES];
    this.campaigns = [...SEED_CAMPAIGNS];
    this.stops = [...SEED_STOPS];
    this.rewards = [...SEED_REWARDS];
    this.reports = generateDemoReports(now);
    this.checkins = generateDemoCheckins(now);
    this.venueUpdates = generateDemoVenueUpdates(now);
  }

  // ---------- Users ----------

  async getUser(userId: string): Promise<User | null> {
    return this.users.find((u) => u.id === userId) ?? null;
  }

  async getDemoUser(): Promise<User> {
    const u = this.users.find((x) => x.id === 'usr_demo');
    if (!u) throw new Error('demo user missing from seed');
    return u;
  }

  async updateUser(userId: string, patch: Partial<Pick<User, 'display_name' | 'city' | 'language' | 'privacy_mode' | 'interests'>>): Promise<User | null> {
    const u = this.users.find((x) => x.id === userId);
    if (!u) return null;
    Object.assign(u, patch);
    return u;
  }

  /** Data deletion placeholder — records the request; real purge is post-MVP. */
  async requestUserDeletion(userId: string): Promise<{ requested: true }> {
    this.deletionRequests.push({ user_id: userId, requested_at: new Date().toISOString() });
    return { requested: true };
  }

  // ---------- Venues & scores ----------

  async listVenues(): Promise<Venue[]> {
    return [...this.venues];
  }

  async getVenue(venueId: string): Promise<Venue | null> {
    return this.venues.find((v) => v.id === venueId) ?? null;
  }

  async upsertVenue(venue: Venue): Promise<Venue> {
    const i = this.venues.findIndex((v) => v.id === venue.id);
    if (i >= 0) this.venues[i] = venue;
    else this.venues.push(venue);
    return venue;
  }

  async getVenueScore(venueId: string, now: Date = new Date()): Promise<VenueLiveScore> {
    return calculateVenueLiveScore({
      venueId,
      reports: this.reports,
      checkins: this.checkins,
      venueUpdates: this.venueUpdates,
      now,
    });
  }

  async listVenueScores(now: Date = new Date()): Promise<Map<string, VenueLiveScore>> {
    const map = new Map<string, VenueLiveScore>();
    for (const venue of this.venues) {
      map.set(venue.id, await this.getVenueScore(venue.id, now));
    }
    return map;
  }

  /** Admin/venue-dashboard action: post a venue-confirmed status. */
  async setVenueStatus(venueId: string, status: VenueStatus, messageAr?: string, messageEn?: string): Promise<VenueStatusUpdate> {
    const update: VenueStatusUpdate = {
      id: uid('vsu'),
      venue_id: venueId,
      status,
      message_ar: messageAr ?? null,
      message_en: messageEn ?? null,
      created_at: new Date().toISOString(),
    };
    this.venueUpdates.push(update);
    return update;
  }

  async saveVenue(userId: string, venueId: string): Promise<void> {
    if (!this.savedVenues.some((s) => s.user_id === userId && s.venue_id === venueId)) {
      this.savedVenues.push({ user_id: userId, venue_id: venueId });
      this.analytics.track(ANALYTICS_EVENTS.VENUE_SAVED, { venue_id: venueId }, userId);
    }
  }

  // ---------- Live reports ----------

  async submitReport(input: SubmitReportInput): Promise<VenueLiveReport> {
    const user = await this.getUser(input.userId);
    const report: VenueLiveReport = {
      id: uid('rep'),
      venue_id: input.venueId,
      user_id: input.userId,
      crowd_level: input.crowd,
      queue_level: input.queue,
      parking_level: input.parking,
      vibe_level: input.vibe,
      worth_it: input.worthIt,
      note: input.note ?? null,
      photo_url: input.photoUrl ?? null,
      visibility: 'public',
      reporter_scout_score: user?.scout_score ?? 0,
      // Free-text/photos enter the moderation queue; structured levels apply immediately.
      moderation_status: input.note || input.photoUrl ? 'pending' : 'approved',
      created_at: new Date().toISOString(),
    };
    this.reports.push(report);
    this.analytics.track(ANALYTICS_EVENTS.REPORT_SUBMITTED, { venue_id: input.venueId }, input.userId);
    return report;
  }

  async listReportsForVenue(venueId: string, opts: { includeRemoved?: boolean } = {}): Promise<VenueLiveReport[]> {
    return this.reports
      .filter((r) => r.venue_id === venueId && (opts.includeRemoved || r.moderation_status !== 'removed'))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  // ---------- Check-ins ----------

  async createCheckin(input: { userId: string; venueId: string; visibility?: Visibility; source?: CheckinSource }): Promise<Checkin> {
    const checkin: Checkin = {
      id: uid('chk'),
      user_id: input.userId,
      venue_id: input.venueId,
      // Privacy-safe default: private unless the user explicitly opts in.
      visibility: input.visibility ?? DEFAULT_CHECKIN_VISIBILITY,
      source: input.source ?? 'manual',
      created_at: new Date().toISOString(),
    };
    this.checkins.push(checkin);
    this.analytics.track(ANALYTICS_EVENTS.CHECKIN_CREATED, { venue_id: input.venueId, visibility: checkin.visibility }, input.userId);
    return checkin;
  }

  async listUserCheckins(userId: string): Promise<Checkin[]> {
    return this.checkins.filter((c) => c.user_id === userId).sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  /** Aggregate, privacy-thresholded check-in count for public/venue surfaces. */
  async getVenueCheckinAggregate(venueId: string): Promise<number | null> {
    return getPublicCheckinCount(this.checkins.filter((c) => c.venue_id === venueId));
  }

  // ---------- Passport ----------

  async listCampaigns(): Promise<PassportCampaign[]> {
    return [...this.campaigns];
  }

  async getCampaign(campaignId: string): Promise<PassportCampaign | null> {
    return this.campaigns.find((c) => c.id === campaignId) ?? null;
  }

  async listStops(campaignId: string): Promise<PassportStop[]> {
    return this.stops.filter((s) => s.campaign_id === campaignId).sort((a, b) => a.sort_order - b.sort_order);
  }

  async getProgress(campaignId: string, userId: string): Promise<PassportProgress | null> {
    return this.progress.find((p) => p.campaign_id === campaignId && p.user_id === userId) ?? null;
  }

  async joinCampaign(campaignId: string, userId: string, now: Date = new Date()): Promise<Result<PassportProgress>> {
    const campaign = await this.getCampaign(campaignId);
    if (!campaign) return err('campaign_not_found');
    const result = joinPassportCampaign({ campaign, existingProgress: this.progress, userId, now });
    if (result.ok) {
      this.progress.push(result.value);
      this.analytics.track(ANALYTICS_EVENTS.PASSPORT_JOINED, { campaign_id: campaignId }, userId);
    }
    return result;
  }

  /**
   * Collect a stamp for a stop, backed by a check-in (creates one when absent).
   * Handles completion: sets completed_at when required stops are met.
   */
  async collectStampAtStop(input: {
    campaignId: string;
    stopId: string;
    userId: string;
    method?: StampVerificationMethod;
    adminOverride?: boolean;
    now?: Date;
  }): Promise<Result<{ stamp: PassportStamp; progress: CampaignProgressSummary; completed: boolean }>> {
    const now = input.now ?? new Date();
    const campaign = await this.getCampaign(input.campaignId);
    if (!campaign) return err('campaign_not_found');
    const stop = this.stops.find((s) => s.id === input.stopId) ?? null;
    if (!stop) return err('stop_not_found');
    const progress = await this.getProgress(input.campaignId, input.userId);

    const method = input.method ?? 'qr_code';
    let checkin: Checkin | null = null;
    if (method !== 'admin_manual') {
      checkin =
        this.checkins.find(
          (c) => c.user_id === input.userId && c.venue_id === stop.venue_id && new Date(c.created_at).getTime() > now.getTime() - 6 * 3600_000,
        ) ?? (await this.createCheckin({ userId: input.userId, venueId: stop.venue_id, source: method === 'qr_code' ? 'qr' : method === 'gps_proximity' ? 'gps' : 'venue_code' }));
    }

    const result = collectStamp({
      campaign,
      stop,
      userId: input.userId,
      checkin,
      existingStamps: this.stamps,
      progress,
      verificationMethod: method,
      adminOverride: input.adminOverride,
      now,
    });
    if (!result.ok) return err(result.reason);

    this.stamps.push(result.value);
    this.analytics.track(ANALYTICS_EVENTS.STAMP_COLLECTED, { campaign_id: campaign.id, stop_id: stop.id }, input.userId);

    const summary = calculateCampaignProgress({ campaign, stops: this.stops, stamps: this.stamps, userId: input.userId });
    let completed = false;
    if (summary.isComplete && progress && !progress.completed_at) {
      const done = completeCampaign({ campaign, stops: this.stops, stamps: this.stamps, progress, now });
      if (done.ok) {
        progress.completed_at = done.value.completed_at;
        completed = true;
        this.analytics.track(ANALYTICS_EVENTS.PASSPORT_COMPLETED, { campaign_id: campaign.id }, input.userId);
      }
    }
    return ok({ stamp: result.value, progress: summary, completed });
  }

  async getCampaignProgressSummary(campaignId: string, userId: string): Promise<CampaignProgressSummary | null> {
    const campaign = await this.getCampaign(campaignId);
    if (!campaign) return null;
    return calculateCampaignProgress({ campaign, stops: this.stops, stamps: this.stamps, userId });
  }

  async listUserStamps(userId: string): Promise<PassportStamp[]> {
    return this.stamps.filter((s) => s.user_id === userId);
  }

  // ---------- Plans (friend voting) ----------

  async createPlan(input: CreatePlanInput): Promise<Result<Plan>> {
    const unique = [...new Set(input.venueIds)];
    if (unique.length < 2 || unique.length > 5) return err('plan_needs_2_to_5_venues');
    const plan: Plan = {
      id: uid('plan'),
      creator_id: input.creatorId,
      title: input.title || 'خطة الليلة',
      city: 'riyadh',
      selected_venue_id: null,
      planned_for: input.plannedFor ?? null,
      notes: input.notes ?? null,
      share_token: shareToken(),
      created_at: new Date().toISOString(),
    };
    this.plans.push(plan);
    for (const venueId of unique) {
      this.planOptions.push({ id: uid('opt'), plan_id: plan.id, venue_id: venueId });
    }
    this.analytics.track(ANALYTICS_EVENTS.PLAN_CREATED, { plan_id: plan.id, options: unique.length }, input.creatorId);
    return ok(plan);
  }

  async getPlanByToken(token: string): Promise<PlanDetail | null> {
    const plan = this.plans.find((p) => p.share_token === token) ?? null;
    return plan ? this.getPlanDetail(plan.id) : null;
  }

  async getPlanDetail(planId: string): Promise<PlanDetail | null> {
    const plan = this.plans.find((p) => p.id === planId) ?? null;
    if (!plan) return null;
    const options = this.planOptions.filter((o) => o.plan_id === planId);
    const detail = options.flatMap((option) => {
      const venue = this.venues.find((v) => v.id === option.venue_id);
      if (!venue) return [];
      const votes = this.planVotes.filter((vt) => vt.plan_id === planId && vt.venue_id === option.venue_id).length;
      return [{ option, venue, votes }];
    });
    return {
      plan,
      options: detail.sort((a, b) => b.votes - a.votes),
      rsvps: this.planRsvps.filter((r) => r.plan_id === planId),
      totalVotes: this.planVotes.filter((v) => v.plan_id === planId).length,
    };
  }

  async listUserPlans(userId: string): Promise<Plan[]> {
    return this.plans.filter((p) => p.creator_id === userId).sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  /** One vote per user per plan; re-voting moves the vote. */
  async votePlan(planId: string, venueId: string, userId: string): Promise<Result<PlanVote>> {
    const plan = this.plans.find((p) => p.id === planId);
    if (!plan) return err('plan_not_found');
    if (!this.planOptions.some((o) => o.plan_id === planId && o.venue_id === venueId)) return err('venue_not_in_plan');
    this.planVotes = this.planVotes.filter((v) => !(v.plan_id === planId && v.user_id === userId));
    const vote: PlanVote = { id: uid('vote'), plan_id: planId, venue_id: venueId, user_id: userId, created_at: new Date().toISOString() };
    this.planVotes.push(vote);
    this.analytics.track(ANALYTICS_EVENTS.PLAN_VOTED, { plan_id: planId, venue_id: venueId }, userId);
    return ok(vote);
  }

  async rsvpPlan(planId: string, userId: string, status: PlanRsvp['status']): Promise<PlanRsvp> {
    this.planRsvps = this.planRsvps.filter((r) => !(r.plan_id === planId && r.user_id === userId));
    const rsvp: PlanRsvp = { id: uid('rsvp'), plan_id: planId, user_id: userId, status, created_at: new Date().toISOString() };
    this.planRsvps.push(rsvp);
    return rsvp;
  }

  /** Creator locks in the winning venue. */
  async finalizePlan(planId: string, venueId: string, userId: string): Promise<Result<Plan>> {
    const plan = this.plans.find((p) => p.id === planId);
    if (!plan) return err('plan_not_found');
    if (plan.creator_id !== userId) return err('only_creator_can_finalize');
    if (!this.planOptions.some((o) => o.plan_id === planId && o.venue_id === venueId)) return err('venue_not_in_plan');
    plan.selected_venue_id = venueId;
    return ok(plan);
  }

  // ---------- Moderation ----------

  async flagContent(input: { contentType: ModerationContentType; contentId: string; reason: string; reporterId?: string | null }): Promise<ModerationFlag> {
    const flag: ModerationFlag = {
      id: uid('flag'),
      content_type: input.contentType,
      content_id: input.contentId,
      reason: input.reason,
      reporter_id: input.reporterId ?? null,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    this.moderationFlags.push(flag);
    return flag;
  }

  async listModerationQueue(): Promise<{ flags: ModerationFlag[]; pendingReports: VenueLiveReport[] }> {
    return {
      flags: this.moderationFlags.filter((f) => f.status === 'pending'),
      pendingReports: this.reports.filter((r) => r.moderation_status === 'pending'),
    };
  }

  async moderateReport(reportId: string, decision: Exclude<ModerationStatus, 'pending'>): Promise<Result<VenueLiveReport>> {
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) return err('report_not_found');
    report.moderation_status = decision;
    return ok(report);
  }

  async resolveFlag(flagId: string, decision: Exclude<ModerationStatus, 'pending'>): Promise<Result<ModerationFlag>> {
    const flag = this.moderationFlags.find((f) => f.id === flagId);
    if (!flag) return err('flag_not_found');
    flag.status = decision;
    return ok(flag);
  }

  // ---------- Analytics ----------

  track: AnalyticsClient['track'] = (name, properties, userId) => {
    this.analytics.track(name, properties, userId);
  };

  async listAnalyticsSummary(): Promise<Record<string, number>> {
    return this.analytics.countsByEvent();
  }

  async listAnalyticsEvents(): Promise<AnalyticsEventRow[]> {
    return this.analytics.events.map((e, i) => ({
      id: `evt_${i}`,
      user_id: e.userId,
      event_name: e.name,
      properties: e.properties,
      created_at: e.timestamp,
    }));
  }
}

let singleton: WainMockDb | null = null;

/** Shared singleton for app runtimes (tests construct their own instances). */
export function getDb(): WainMockDb {
  if (!singleton) singleton = new WainMockDb();
  return singleton;
}

export function resetDb(): void {
  singleton = null;
}
