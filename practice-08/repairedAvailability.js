/**
 * Practice #08 Minimal Repaired Version
 * Fixes BUG-A (strict < / > overlap) and BUG-B (no in-place mutation of bookings).
 */
export function checkAvailabilityRepaired({ start, end, now = 540, blocked = false, bookings = [] }) {
  if (!Number.isInteger(start) || !Number.isInteger(end) || !Number.isInteger(now)) {
    return { available: false, reasonCode: 'INVALID_TYPE', message: 'Unavailable: Times must be integer minutes.' };
  }
  if (start < 0 || end > 1440 || start >= end) {
    return { available: false, reasonCode: 'INVALID_RANGE', message: 'Unavailable: End time must be after start time within 0..1440.' };
  }
  if (start <= now) {
    return { available: false, reasonCode: 'PAST_TIME', message: 'Unavailable: Start time must be strictly after current time.' };
  }
  if (end - start > 120) {
    return { available: false, reasonCode: 'MAX_DURATION', message: 'Unavailable: Duration cannot exceed 120 minutes.' };
  }
  if (blocked) {
    return { available: false, reasonCode: 'ROOM_BLOCKED', message: 'Unavailable: Selected room is currently blocked.' };
  }

  for (const b of bookings) {
    if (start < b.end && end > b.start) {
      return {
        available: false,
        reasonCode: 'OVERLAP',
        message: `Unavailable: Conflicts with existing booking (${b.start}-${b.end}).`
      };
    }
  }

  return { available: true, reasonCode: 'AVAILABLE', message: 'Available: Room B-304 is free for the requested interval.' };
}
