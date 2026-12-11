import { describe, it, expect } from 'vitest';
import { checkRoomAvailability } from '../src/domain/availability.js';
import { normalizeBooking, normalizeBookingsList, BookingFormatError } from '../src/adapters/bookingAdapter.js';

describe('Practice #09 — Refactored Pure Domain + Adapter Suite', () => {
  const now = 540;

  it('rejects past time and start == now (AC1)', () => {
    expect(checkRoomAvailability({ start: 500, end: 530, now, blocked: false, bookings: [] }).reasonCode).toBe('PAST_TIME');
    expect(checkRoomAvailability({ start: 540, end: 570, now, blocked: false, bookings: [] }).reasonCode).toBe('PAST_TIME');
  });

  it('rejects reversed interval and zero duration (AC1)', () => {
    expect(checkRoomAvailability({ start: 720, end: 660, now, blocked: false, bookings: [] }).reasonCode).toBe('INVALID_RANGE');
    expect(checkRoomAvailability({ start: 660, end: 660, now, blocked: false, bookings: [] }).reasonCode).toBe('INVALID_RANGE');
  });

  it('allows 120-minute duration and rejects 121-minute duration (AC2)', () => {
    expect(checkRoomAvailability({ start: 720, end: 840, now, blocked: false, bookings: [] }).available).toBe(true);
    const over = checkRoomAvailability({ start: 720, end: 841, now, blocked: false, bookings: [] });
    expect(over.available).toBe(false);
    expect(over.reasonCode).toBe('MAX_DURATION');
  });

  it('rejects blocked room (AC3)', () => {
    const res = checkRoomAvailability({ start: 660, end: 720, now, blocked: true, bookings: [] });
    expect(res.available).toBe(false);
    expect(res.reasonCode).toBe('ROOM_BLOCKED');
  });

  it('rejects overlap and allows touching endpoints (AC4)', () => {
    const existing = [{ start: 600, end: 660 }];
    expect(checkRoomAvailability({ start: 630, end: 690, now, blocked: false, bookings: existing }).reasonCode).toBe('OVERLAP');
    expect(checkRoomAvailability({ start: 660, end: 720, now, blocked: false, bookings: existing }).available).toBe(true);
    expect(checkRoomAvailability({ start: 550, end: 600, now, blocked: false, bookings: existing }).available).toBe(true);
  });

  it('Adapter normalizes both {start, end} and {startTime, endTime} without mutating fixtures (AC5)', () => {
    const mixed = [{ start: 840, end: 900 }, { startTime: 600, endTime: 660 }];
    const snapshot = structuredClone(mixed);

    expect(normalizeBooking(mixed[0])).toEqual({ start: 840, end: 900, label: undefined });
    expect(normalizeBooking(mixed[1])).toEqual({ start: 600, end: 660, label: undefined });

    const resFree = checkRoomAvailability({ start: 660, end: 720, now, blocked: false, bookings: mixed });
    const resConflict = checkRoomAvailability({ start: 620, end: 680, now, blocked: false, bookings: mixed });
    expect(resFree.available).toBe(true);
    expect(resConflict.available).toBe(false);
    expect(mixed).toEqual(snapshot);
  });

  it('Adapter explicitly rejects malformed booking shapes', () => {
    expect(() => normalizeBooking(null)).toThrow(BookingFormatError);
    expect(() => normalizeBooking({ begin: 600, finish: 660 })).toThrow(BookingFormatError);
    expect(() => normalizeBooking({ startTime: 700, endTime: 600 })).toThrow(BookingFormatError);
    expect(() => normalizeBookingsList('not-an-array')).toThrow(BookingFormatError);
  });
});
