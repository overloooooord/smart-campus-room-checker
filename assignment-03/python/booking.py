"""Smart Campus Room Availability Checker (Assignment #03 final)."""


def _is_valid_int(val):
    return isinstance(val, int) and not isinstance(val, bool)


def can_book(start, end, now, blocked, existing):
    """Return True iff Room B-304 can be booked for [start, end) under AC1-AC5."""
    if not (_is_valid_int(start) and _is_valid_int(end) and _is_valid_int(now)):
        return False
    if not (0 <= now <= 1439):
        return False
    # AC1: integer minutes in [0, 1440], strictly positive interval, strictly after now
    if start < 0 or end > 1440 or start >= end:
        return False
    if start <= now:
        return False
    # AC2: duration at most 120 minutes
    if (end - start) > 120:
        return False
    # AC3: reject blocked room
    if blocked:
        return False
    # AC4 & AC5: reject strict interval overlap, allow endpoint touching, never mutate existing
    for b_start, b_end in existing:
        if start < b_end and end > b_start:
            return False
    return True
