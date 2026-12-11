import { describe, it, expect } from 'vitest';
import { checkAvailabilityRepaired } from '../practice-08/repairedAvailability.js';

describe('Practice #08 — Repaired Regression Suite', () => {
  it('AC1: rejects start >= end, past requests, and start == now', () => {
    expect(checkAvailabilityRepaired({ start: 540, end: 570, now: 540, blocked: false, bookings: [] }).available).toBe(false);
    expect(checkAvailabilityRepaired({ start: 500, end: 530, now: 540, blocked: false, bookings: [] }).available).toBe(false);
    expect(checkAvailabilityRepaired({ start: 720, end: 660, now: 540, blocked: false, bookings: [] }).available).toBe(false);
  });

  it('AC2: allows 120 minutes and rejects 121 minutes', () => {
    expect(checkAvailabilityRepaired({ start: 720, end: 840, now: 540, blocked: false, bookings: [] }).available).toBe(true);
    expect(checkAvailabilityRepaired({ start: 720, end: 841, now: 540, blocked: false, bookings: [] }).available).toBe(false);
  });

  it('AC3: rejects blocked room', () => {
    expect(checkAvailabilityRepaired({ start: 660, end: 720, now: 540, blocked: true, bookings: [] }).available).toBe(false);
  });

  it('AC4: rejects true overlap and allows endpoint-touching intervals', () => {
    const existing = [{ start: 600, end: 660 }];
    expect(checkAvailabilityRepaired({ start: 630, end: 690, now: 540, blocked: false, bookings: existing }).available).toBe(false);
    expect(checkAvailabilityRepaired({ start: 660, end: 720, now: 540, blocked: false, bookings: existing }).available).toBe(true);
    expect(checkAvailabilityRepaired({ start: 550, end: 600, now: 540, blocked: false, bookings: existing }).available).toBe(true);
  });

  it('AC5: does not mutate original unsorted bookings array', () => {
    const original = [{ start: 840, end: 900 }, { start: 600, end: 660 }];
    const snapshot = structuredClone(original);
    const res = checkAvailabilityRepaired({ start: 660, end: 720, now: 540, blocked: false, bookings: original });
    expect(res.available).toBe(true);
    expect(original).toEqual(snapshot);
  });
});
