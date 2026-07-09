/** Tiny id helpers — no external uuid dependency. */

declare const crypto: { randomUUID?: () => string } | undefined;

let counter = 0;

export function uid(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && crypto?.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  counter += 1;
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}${counter}`;
}

/** Unguessable-enough token for MVP share links (not a security boundary). */
export function shareToken(): string {
  return uid('shr').replace(/[^a-z0-9]/gi, '').slice(0, 24);
}

export const nowIso = (d: Date): string => d.toISOString();

export const minutesAgo = (now: Date, minutes: number): string =>
  new Date(now.getTime() - minutes * 60_000).toISOString();
