## Project
Smart Campus room availability checker (Room B-304, KBTU Study Pod); one room, fictional data, fixed current clock (`now = 540` / 09:00).

## Structure
- `assignment-03/python/` — Python 3 standard-library `can_book(...)` implementation (`v1` and final) and `unittest` suite.
- `practice-08/` — Controlled buggy baseline (`buggyAvailability.js`), repaired version (`repairedAvailability.js`), and `skills/bug-detector/SKILL.md`.
- `src/domain/availability.js` — Pure room availability decision function (`checkRoomAvailability`).
- `src/adapters/bookingAdapter.js` — Adapter normalizing `{ start, end }` and `{ startTime, endTime }` fixture shapes.
- `src/fixtures/bookings.js` — Immutable fictional bookings data.
- `public/` — Static responsive UIs (hub, Assignment #03 v1/final, Practice #08, Practice #09, Practice #12 code-based & declarative low-code canvas).
- `tests/` — Vitest regression suites (`practice08.*.test.js`, `practice09.refactor.test.js`) and Playwright cross-implementation comparison (`practice12_compare.mjs`).

## Constraints
Preserve AC1–AC6; no backend, login, database, payments, or booking creation.
- AC1: Candidate times are integer minutes after midnight: `0 <= start < end <= 1440`; `start` must be strictly after `now`.
- AC2: Duration must be `> 0` and `<= 120` minutes (`120` is allowed; `121` is rejected).
- AC3: Reject every request when `blocked === true`.
- AC4: Reject overlap with existing bookings; intervals touching only at endpoints do NOT overlap.
- AC5: Return unambiguous `Available` / `Unavailable` verdict without mutating booking fixtures.
- AC6: Provide clear validation feedback and responsive desktop/mobile layout.

## Engineering rules
Prefer pure functions and minimal changes; use at most 2 justified patterns (Module Boundary + Adapter).
Do not add Singleton, Factory, or unnecessary Strategy hierarchies when only one policy exists.
Do not mutate booking fixtures; keep responsive UI feedback.

## Verification
Run `npx vitest run tests/practice08.repaired.test.js tests/practice09.refactor.test.js` and `python3 -m unittest -v test_booking.py`.
Report changed files, rationale, and exact terminal test evidence.
