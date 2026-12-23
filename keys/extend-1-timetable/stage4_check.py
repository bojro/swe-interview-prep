"""STAGE 4 CHECK. Interviewer eyes only. Not the candidate's file.

After the clock, copy this into the drill folder as test_stage4.py and run ./run.sh test.
It only uses names that exist in the pristine code (parse_rows, summarise_all, fmt_time, render),
so it works whether the candidate shifted the times in parse_time or in a separate step.
"""
from headway import summarise_all
from report import fmt_time, render
from timetable import parse_rows

HARBOUR = ("N9", "Harbour")
SQUARE = ("7", "Market Square")


def summary(key, *times):
    rows = [(key[0], key[1], t) for t in times]
    return summarise_all(parse_rows(rows))[key]


def shown(s):
    return (fmt_time(s.first), fmt_time(s.last), s.count, s.longest_gap)


def test_trips_after_midnight_end_the_service_day():
    s = summary(HARBOUR, "22:00", "22:30", "23:00", "23:30", "00:00", "00:30")
    assert shown(s) == ("22:00", "00:30", 6, 30)


def test_row_order_still_does_not_matter():
    s = summary(HARBOUR, "00:30", "23:00", "22:00", "00:00", "23:30", "22:30")
    assert shown(s) == ("22:00", "00:30", 6, 30)


def test_the_wait_is_measured_across_midnight():
    s = summary(HARBOUR, "23:10", "00:25")
    assert shown(s) == ("23:10", "00:25", 2, 75)


def test_day_routes_are_unchanged():
    s = summary(SQUARE, "06:00", "06:30", "07:00", "08:00", "07:30")
    assert shown(s) == ("06:00", "08:00", 5, 30)


def test_the_first_trip_of_the_service_day_is_0400():
    s = summary(SQUARE, "04:00", "03:59", "05:00")
    assert shown(s) == ("04:00", "03:59", 3, 1379)


def test_report_line():
    rows = [("N9", "Harbour", t) for t in ("22:00", "22:30", "23:00", "23:30", "00:00", "00:30")]
    text = render(summarise_all(parse_rows(rows)), max_gap=30)
    assert text.splitlines()[1].split() == ["N9", "Harbour", "22:00", "00:30", "6", "30", "min"]
