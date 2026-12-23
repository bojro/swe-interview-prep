"""Per-stop service summaries."""
from collections import namedtuple

Summary = namedtuple("Summary", "first last count longest_gap")


def group(departures):
    """{(route, stop): [minutes, ...]}, keyed in the order each stop first appears in the sheet."""
    groups = {}
    for d in departures:
        groups.setdefault((d.route, d.stop), []).append(d.minutes)
    return groups


def longest_gap(times):
    """The longest wait between one departure and the next, in minutes. 0 for a single trip."""
    longest = 0
    for earlier, later in zip(times, times[1:]):
        longest = max(longest, later - earlier)
    return longest


def summarise(times):
    return Summary(
        first=times[0],
        last=times[-1],
        count=len(times),
        longest_gap=longest_gap(times),
    )


def summarise_all(departures):
    """{(route, stop): Summary} for every stop in the sheet."""
    return {key: summarise(times) for key, times in group(departures).items()}
