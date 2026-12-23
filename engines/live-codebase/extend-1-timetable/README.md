# headway: check a timetable against the waiting-time standard

Planners keep the weekday timetable in a spreadsheet. `headway` reads the CSV export of that sheet
and prints, for every stop, the first and last departure, the number of trips, and the longest
wait between one departure and the next. A stop whose longest wait is over the standard
(30 minutes unless you say otherwise) is marked, so it can be fixed before the timetable is printed.

## Run
    python3 .                              # report for timetable.csv
    python3 . other.csv --max-gap 20       # another sheet, a stricter standard
    python3 -m pytest -q

Output:

    route  stop           first  last   trips  longest wait
    12     Station        06:15  08:15  5      30 min
    N9     Harbour        22:00  23:30  4      30 min

## Input

One departure per row: `route,stop,time`. Times are `HH:MM` on the 24-hour clock, `00:00` to `23:59`.

    route,stop,time
    7,Market Square,06:00
    12,Station,06:15

Notes:
  * Routes can be mixed together in the sheet. Each stop is reported once, in the order it first appears.
  * The header row, blank rows and rows starting with `#` are ignored. Planners use `#` rows for notes.
  * A stop with a single departure has a longest wait of 0.

## How it fits together

    timetable.py   load(path) and parse_rows(rows) turn sheet rows into Departure(route, stop, minutes)
    headway.py     group(departures) collects the times for each stop; summarise(times) gives a
                   Summary(first, last, count, longest_gap); summarise_all does every stop
    report.py      render(summaries, max_gap) lays the summaries out as text
    __main__.py    the command line

Times are plain integers inside the program (minutes since midnight) and only become text again
in `report.fmt_time`.

## Running by hand (any OS)

Python 3.9 or newer. The only dependency is `pytest`. `run.sh` wraps the commands below.

macOS / Linux:

```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m pytest -q          # tests  (./run.sh test)
.venv/bin/python .              # run it (./run.sh demo)
```

Windows (PowerShell):

```
py -3 -m venv .venv                    # or: python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m pytest -q
.venv\Scripts\python .
```

Reset to the original state. This discards every edit to the `.py` files and to `timetable.csv`
in this folder:

```
# macOS / Linux  (same as ./run.sh reset)
rm -f ./*.py && cp -R .seed/. .
# Windows (PowerShell)
Remove-Item -Force *.py; Copy-Item -Force .seed\* .
```
