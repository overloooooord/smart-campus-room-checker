import { normalizeBookingsList } from '../adapters/bookingAdapter.js';

/**
 * Pure domain module boundary for Smart Campus Room Availability Checker (AC1-AC5).
 * Decoupled from DOM presentation and external fixture schemas.
 */
export function checkRoomAvailability({ start, end, now = 540, blocked = false, bookings = [] }) {
  if (!Number.isInteger(start) || !Number.isInteger(end) || !Number.isInteger(now)) {
    return {
      available: false,
      reasonCode: 'INVALID_TYPE',
      message: 'Unavailable: Start and end times must be whole integer minutes.'
    };
  }

  if (now < 0 || now > 1439) {
    return {
      available: false,
      reasonCode: 'INVALID_CLOCK',
      message: 'Unavailable: Current clock minute must be within 0..1439.'
    };
  }

  if (start < 0 || end > 1440 || start >= end) {
    return {
      available: false,
      reasonCode: 'INVALID_RANGE',
      message: 'Unavailable: Start time must be strictly before end time within 00:00–24:00.'
    };
  }

  if (start <= now) {
    return {
      available: false,
      reasonCode: 'PAST_TIME',
      message: `Unavailable: Start minute (${start}) must be strictly after current time (${now}).`
    };
  }

  const duration = end - start;
  if (duration > 120) {
    return {
      available: false,
      reasonCode: 'MAX_DURATION',
      message: `Unavailable: Requested duration (${duration} min) exceeds the 120-minute maximum.`
    };
  }

  if (blocked) {
    return {
      available: false,
      reasonCode: 'ROOM_BLOCKED',
      message: 'Unavailable: Room B-304 is currently blocked for maintenance.'
    };
  }

  const normalizedBookings = normalizeBookingsList(bookings);

  for (const booking of normalizedBookings) {
    if (start < booking.end && end > booking.start) {
      return {
        available: false,
        reasonCode: 'OVERLAP',
        message: `Unavailable: Conflicts with existing booking (${booking.start}–${booking.end} min).`
      };
    }
  }

  return {
    available: true,
    reasonCode: 'AVAILABLE',
    message: `Available: Room B-304 is free for ${duration} minutes.`
  };
}
