"""Reading the planning sheet export."""
import csv
from collections import namedtuple

# One row of the sheet. `minutes` is the departure time as minutes since midnight.
Departure = namedtuple("Departure", "route stop minutes")


def parse_time(text):
    """'07:05' -> 425."""
    hours, minutes = text.strip().split(":")
    hours, minutes = int(hours), int(minutes)
    if not (0 <= hours <= 23 and 0 <= minutes <= 59):
        raise ValueError(f"not a time of day: {text!r}")
    return hours * 60 + minutes


def parse_rows(rows):
    """Turn (route, stop, 'HH:MM') rows into Departures.

    Blank rows, the header row and rows starting with '#' are skipped.
    """
    departures = []
    for row in rows:
        cells = [cell.strip() for cell in row]
        if not cells or not cells[0] or cells[0].startswith("#") or cells[0] == "route":
            continue
        route, stop, time = cells[:3]
        departures.append(Departure(route, stop, parse_time(time)))
    return departures


def load(path):
    with open(path, newline="") as f:
        return parse_rows(csv.reader(f))
