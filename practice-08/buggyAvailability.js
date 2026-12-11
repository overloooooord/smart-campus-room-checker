/**
 * Practice #08 Controlled Buggy Baseline
 * Contains BUG-A (endpoint touch treated as conflict) and BUG-B (mutates original bookings array).
 */
export function checkAvailabilityBuggy({ start, end, now = 540, blocked = false, bookings = [] }) {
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

  // BUG-B: sorts the caller's array in-place (mutating input fixture)
  bookings.sort((a, b) => a.start - b.start);

  for (const b of bookings) {
    // BUG-A: uses <= and >= so touching endpoints (e.g., 660 against 600..660) fail as overlap
    if (start <= b.end && end >= b.start) {
      return {
        available: false,
        reasonCode: 'OVERLAP',
        message: `Unavailable: Conflicts with existing booking (${b.start}-${b.end}).`
      };
    }
  }

  return { available: true, reasonCode: 'AVAILABLE', message: 'Available: Room B-304 is free for the requested interval.' };
}
