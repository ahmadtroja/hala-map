/**
 * Analytics abstraction layer.
 * Apps depend only on `AnalyticsClient` + the typed event names below, so the
 * provider (console/in-memory today; Amplitude/Mixpanel/PostHog later) can be
 * swapped without touching product code.
 */

declare const console: { log: (...args: unknown[]) => void };

export const ANALYTICS_EVENTS = {
  APP_OPEN: 'app_open',
  CITY_SELECTED: 'city_selected',
  VENUE_VIEWED: 'venue_viewed',
  MAP_FILTER_USED: 'map_filter_used',
  REPORT_SUBMITTED: 'report_submitted',
  CHECKIN_CREATED: 'checkin_created',
  PASSPORT_JOINED: 'passport_joined',
  STAMP_COLLECTED: 'stamp_collected',
  PASSPORT_COMPLETED: 'passport_completed',
  PLAN_CREATED: 'plan_created',
  PLAN_VOTED: 'plan_voted',
  SHARE_CARD_CREATED: 'share_card_created',
  BOOKING_LINK_CLICKED: 'booking_link_clicked',
  VENUE_SAVED: 'venue_saved',
} as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];

export type AnalyticsProperties = Record<string, string | number | boolean | null>;

export interface TrackedEvent {
  name: AnalyticsEventName;
  properties: AnalyticsProperties;
  userId: string | null;
  timestamp: string;
}

export interface AnalyticsClient {
  track(name: AnalyticsEventName, properties?: AnalyticsProperties, userId?: string | null): void;
  identify(userId: string): void;
  flush(): Promise<void>;
}

/** Stores events in memory — used by the mock data layer and the admin analytics view. */
export class InMemoryAnalyticsClient implements AnalyticsClient {
  readonly events: TrackedEvent[] = [];
  private currentUserId: string | null = null;

  track(name: AnalyticsEventName, properties: AnalyticsProperties = {}, userId?: string | null): void {
    this.events.push({
      name,
      properties,
      userId: userId !== undefined ? userId : this.currentUserId,
      timestamp: new Date().toISOString(),
    });
  }

  identify(userId: string): void {
    this.currentUserId = userId;
  }

  async flush(): Promise<void> {
    /* no-op */
  }

  countsByEvent(): Record<string, number> {
    return this.events.reduce<Record<string, number>>((acc, e) => {
      acc[e.name] = (acc[e.name] ?? 0) + 1;
      return acc;
    }, {});
  }
}

/** Console sink for local development. */
export class ConsoleAnalyticsClient extends InMemoryAnalyticsClient {
  override track(name: AnalyticsEventName, properties: AnalyticsProperties = {}, userId?: string | null): void {
    super.track(name, properties, userId);
    // eslint-disable-next-line no-console
    console.log(`[analytics] ${name}`, properties);
  }
}

export function createAnalyticsClient(provider: 'memory' | 'console' = 'memory'): AnalyticsClient {
  return provider === 'console' ? new ConsoleAnalyticsClient() : new InMemoryAnalyticsClient();
}
