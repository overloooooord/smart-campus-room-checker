export const FIXED_NOW_MINUTES = 540; // 09:00

// Standard canonical fixture shape
export const FICTIONAL_BOOKINGS_STANDARD = Object.freeze([
  Object.freeze({ start: 600, end: 660, label: 'SE Lecture Prep (10:00–11:00)' }),
  Object.freeze({ start: 840, end: 930, label: 'Student Team Sync (14:00–15:30)' })
]);

// Alternate legacy feed shape normalized via Adapter
export const FICTIONAL_BOOKINGS_LEGACY_FEED = Object.freeze([
  Object.freeze({ startTime: 720, endTime: 780, label: 'Capstone Review (12:00–13:00)' })
]);
