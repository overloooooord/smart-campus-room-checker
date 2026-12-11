"""Initial v1 AI-generated implementation (preserved before bug fix)."""


def can_book(start, end, now, blocked, existing):
    # Bug in v1: uses `start < now` instead of `start <= now`, allowing `start == now`.
    if not (isinstance(start, int) and isinstance(end, int) and isinstance(now, int)):
        return False
    if isinstance(start, bool) or isinstance(end, bool) or isinstance(now, bool):
        return False
    if start < 0 or end > 1440 or start >= end:
        return False
    if start < now:
        return False
    if (end - start) > 120:
        return False
    if blocked:
        return False
    for b_start, b_end in existing:
        if start < b_end and end > b_start:
            return False
    return True
