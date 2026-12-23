"""Turning summaries into the text report."""

HEADER = ("route", "stop", "first", "last", "trips", "longest wait")


def fmt_time(minutes):
    return f"{minutes // 60:02d}:{minutes % 60:02d}"


def render(summaries, max_gap=None):
    """One line per stop. A stop whose longest wait is more than max_gap minutes is marked."""
    table = [HEADER]
    for (route, stop), s in summaries.items():
        wait = f"{s.longest_gap} min"
        if max_gap is not None and s.longest_gap > max_gap:
            wait += f"  over {max_gap}"
        table.append((route, stop, fmt_time(s.first), fmt_time(s.last), str(s.count), wait))
    widths = [max(len(line[i]) for line in table) for i in range(len(HEADER))]
    return "\n".join(
        "  ".join(cell.ljust(width) for cell, width in zip(line, widths)).rstrip()
        for line in table
    )
