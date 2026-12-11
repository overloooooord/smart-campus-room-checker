import copy
import os
import unittest

# Allow testing booking_v1 via TARGET_MODULE=booking_v1 for Task 4 evidence
TARGET = os.environ.get("TARGET_MODULE", "booking")
if TARGET == "booking_v1":
    from booking_v1 import can_book
else:
    from booking import can_book


class TestCanBook(unittest.TestCase):
    def setUp(self):
        self.now = 540
        self.blocked = False
        self.existing = [(600, 660)]

    def test_touching_endpoint_after_existing_is_available(self):
        self.assertTrue(can_book(660, 720, self.now, self.blocked, self.existing))

    def test_touching_endpoint_before_existing_is_available(self):
        self.assertTrue(can_book(550, 600, self.now, self.blocked, self.existing))

    def test_overlap_is_unavailable(self):
        self.assertFalse(can_book(630, 690, self.now, self.blocked, self.existing))

    def test_blocked_room_is_unavailable(self):
        self.assertFalse(can_book(660, 720, self.now, True, self.existing))

    def test_exact_120_minutes_is_available(self):
        self.assertTrue(can_book(720, 840, self.now, self.blocked, self.existing))

    def test_121_minutes_is_unavailable(self):
        self.assertFalse(can_book(720, 841, self.now, self.blocked, self.existing))

    def test_starts_now_is_unavailable(self):
        self.assertFalse(can_book(540, 570, self.now, self.blocked, self.existing))

    def test_past_time_is_unavailable(self):
        self.assertFalse(can_book(500, 530, self.now, self.blocked, self.existing))

    def test_reversed_times_is_unavailable(self):
        self.assertFalse(can_book(720, 660, self.now, self.blocked, self.existing))

    def test_zero_duration_is_unavailable(self):
        self.assertFalse(can_book(660, 660, self.now, self.blocked, self.existing))

    def test_day_bounds(self):
        self.assertTrue(can_book(1320, 1440, 1200, False, []))
        self.assertFalse(can_book(-10, 30, 0, False, []))
        self.assertFalse(can_book(1400, 1441, 1200, False, []))

    def test_multiple_bookings_and_non_mutation(self):
        multi = [(600, 660), (780, 840)]
        snapshot = copy.deepcopy(multi)
        self.assertTrue(can_book(660, 780, self.now, False, multi))
        self.assertFalse(can_book(700, 800, self.now, False, multi))
        self.assertEqual(multi, snapshot)


if __name__ == "__main__":
    unittest.main()
