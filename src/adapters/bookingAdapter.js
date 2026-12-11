/**
 * Adapter Pattern: Normalizes heterogeneous booking fixture shapes
 * ({ start, end } vs { startTime, endTime }) into canonical { start, end }.
 */
export class BookingFormatError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BookingFormatError';
  }
}

export function normalizeBooking(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new BookingFormatError('Malformed booking entry: expected an object.');
  }

  let start;
  let end;

  if ('start' in raw || 'end' in raw) {
    start = raw.start;
    end = raw.end;
  } else if ('startTime' in raw || 'endTime' in raw) {
    start = raw.startTime;
    end = raw.endTime;
  } else {
    throw new BookingFormatError('Malformed booking entry: missing {start, end} or {startTime, endTime}.');
  }

  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    throw new BookingFormatError('Malformed booking entry: start and end must be integer minutes.');
  }
  if (start < 0 || end > 1440 || start >= end) {
    throw new BookingFormatError(`Malformed booking interval [${start}, ${end}]: must satisfy 0 <= start < end <= 1440.`);
  }

  return { start, end, label: typeof raw.label === 'string' ? raw.label : undefined };
}

export function normalizeBookingsList(rawBookings) {
  if (!Array.isArray(rawBookings)) {
    throw new BookingFormatError('Malformed bookings collection: expected an array.');
  }
  return rawBookings.map((item) => normalizeBooking(item));
}
