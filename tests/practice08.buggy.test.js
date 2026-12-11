import { describe, it, expect } from 'vitest';
import { checkAvailabilityBuggy } from '../practice-08/buggyAvailability.js';

describe('Practice #08 — Controlled Buggy Baseline (Expected Failures)', () => {
  it('AC1: rejects past or now start time', () => {
    const res = checkAvailabilityBuggy({ start: 540, end: 570, now: 540, blocked: false, bookings: [{ start: 600, end: 660 }] });
    expect(res.available).toBe(false);
  });

  it('AC2: enforces 120-minute max duration', () => {
    const ok = checkAvailabilityBuggy({ start: 720, end: 840, now: 540, blocked: false, bookings: [{ start: 600, end: 660 }] });
    const bad = checkAvailabilityBuggy({ start: 720, end: 841, now: 540, blocked: false, bookings: [{ start: 600, end: 660 }] });
    expect(ok.available).toBe(true);
    expect(bad.available).toBe(false);
  });

  it('AC3: rejects blocked room', () => {
    const res = checkAvailabilityBuggy({ start: 670, end: 720, now: 540, blocked: true, bookings: [] });
    expect(res.available).toBe(false);
  });

  it('BUG-A / AC4: allows booking touching existing endpoint (660-720 after 600-660)', () => {
    const res = checkAvailabilityBuggy({ start: 660, end: 720, now: 540, blocked: false, bookings: [{ start: 600, end: 660 }] });
    expect(res.available).toBe(true);
  });

  it('BUG-B / AC5: does not mutate original bookings array', () => {
    const original = [{ start: 840, end: 900 }, { start: 600, end: 660 }];
    const snapshot = structuredClone(original);
    checkAvailabilityBuggy({ start: 670, end: 720, now: 540, blocked: false, bookings: original });
    expect(original).toEqual(snapshot);
  });
});
