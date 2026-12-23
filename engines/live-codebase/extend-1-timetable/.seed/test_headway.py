from headway import group, summarise_all
from timetable import parse_rows, parse_time

SQUARE = ("7", "Market Square")
STATION = ("12", "Station")


def rows_for(key, *times):
    return [(key[0], key[1], t) for t in times]


def test_parse_time():
    assert parse_time("00:05") == 5
    assert parse_time("07:05") == 425
    assert parse_time("23:59") == 1439


def test_routes_can_be_interleaved():
    """Routes may be mixed together in the sheet. The report keeps the order they first appear in."""
    rows = [
        ("12", "Station", "09:15"),
        ("7", "Market Square", "06:00"),
        ("12", "Station", "09:45"),
        ("7", "Market Square", "06:30"),
    ]
    groups = group(parse_rows(rows))
    assert list(groups) == [STATION, SQUARE]
    assert groups[SQUARE] == [360, 390]
    assert groups[STATION] == [555, 585]


def test_summary_of_one_stop():
    rows = rows_for(SQUARE, "06:00", "06:30", "07:00", "08:00")
    s = summarise_all(parse_rows(rows))[SQUARE]
    assert (s.first, s.last, s.count, s.longest_gap) == (360, 480, 4, 60)


def test_extra_trip_fills_the_long_wait():
    """An extra 07:30 was added to fill the hour between 07:00 and 08:00."""
    rows = rows_for(SQUARE, "06:00", "06:30", "07:00", "08:00") + rows_for(SQUARE, "07:30")
    s = summarise_all(parse_rows(rows))[SQUARE]
    assert s.count == 5
    assert s.longest_gap == 30
