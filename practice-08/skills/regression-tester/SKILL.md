---
name: regression-tester
description: Derive deterministic regression tests from acceptance criteria using fixed clock and fresh fixtures. Use when verifying fixes in the Smart Campus booking application.
---
# Regression Tester

## Procedure
1. Derive tests directly from acceptance criteria (AC1–AC6).
2. Use a fixed current clock (`now = 540`) and fresh non-shared fixtures per test.
3. Assert exact availability outcomes, reason codes, and non-mutation of input bookings.
4. Run tests only if a terminal tool is available.
5. Report unexecuted tests honestly without inventing passing results.
