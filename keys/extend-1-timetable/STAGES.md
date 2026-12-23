# INTERVIEWER SCRIPT - extend 1, a report that trusts the order of its input

Run by the candidate's own Claude Code session per `keys/interviewer/INTERVIEWER-EXTEND.md`.
Drill folder: `engines/live-codebase/extend-1-timetable`. Pristine state: `test_extra_trip_fills_the_long_wait` fails, 3 pass.
Sealed: the candidate must not see this file before or during the round.
Next to this file: `reference_stage3.diff` and `reference_stage4.diff` (apply in that order from the
drill folder with `patch -p1 < <file>`), and `stage4_check.py` (copy into the drill folder as
`test_stage4.py` after the clock).

Give ONE stage at a time. If they ask what the program is for or what the sheet looks like, say
"the README covers it."

## STAGE 1 - follow one row (~8 min)
"Read `README.md` and the code. Then pick one row of `timetable.csv` and tell me everything that
happens to it before it shows up in the report."

LISTENING FOR: the route a row takes. `parse_rows` makes a `Departure(route, stop, minutes)`,
`group` files the minutes under `(route, stop)` in a plain list, `summarise` reads `first`, `last`,
`count` and `longest_gap` off that list, `render` turns minutes back into text. That a time is an
integer (minutes since midnight) everywhere in the middle. That `#` rows are skipped.
STRONG: they run `./run.sh demo` and compare a line of output with the sheet by eye. Anyone who does
this may notice route 7 shows a last departure of 07:30 while the sheet has a 09:00. Do not confirm
or deny; say "hold that thought."
GOOD QUESTION TO REWARD: "does the sheet come in time order?" Answer: "No. Routes are usually kept
together, but planners add a trip by putting a row at the bottom."

## STAGE 2 - say what is wrong before touching it (~8 min)
"One test fails. Before you change anything, tell me what you think is wrong and what you would run
to find out whether you are right."

TRUE CAUSE: `headway.summarise` and `headway.longest_gap` assume each stop's list of times is in
time order. Nothing puts it in time order. `group` appends times in sheet order. The failing test
appends a 07:30 after the 08:00, so the pairs compared are 06:00/06:30, 06:30/07:00, 07:00/08:00 and
08:00/07:30. The last gap is negative and loses to 60, so the hour-long wait is still reported.
`first` and `last` rely on the same assumption: the failure message prints `last=450` (07:30) for a
stop whose last trip is 08:00. The test does not assert on `last`, so only the gap fails.

A GOOD HYPOTHESIS names the assumption and where it lives ("the gap is taken between neighbours in
the list, and the list is in sheet order, not time order") and comes with a cheap check: print the
list `longest_gap` receives, or read `last=450` in the failure output and say what it means.
A WEAK ONE restates the symptom ("the gap is wrong") or blames arithmetic or parsing without saying
how that could produce 60.
If they start editing before stating anything, stop them once: "what do you expect that change to do?"
Do not ask "is the list sorted?" That is the answer.

## STAGE 3 - smallest fix, shown to be right (~10 min)
"Make the smallest change that fixes it, and show me it is right."

MINIMAL FIX: put each stop's times in order in the one place every later step reads from. Two lines
at the end of `headway.group` (`for times in groups.values(): times.sort()`), or `sorted(times)` at
the top of `summarise`. See `reference_stage3.diff`. Result: 4 passed, and the demo line for route 7
becomes `7  Market Square  06:00  09:00  7  30 min` with no "over 30" mark.

NARROW FIX, passes the test, still wrong: `sorted(times)` inside `longest_gap` only. All four tests
pass, but `first` and `last` still come from sheet order and the demo still shows a last departure
of 07:30 for route 7. If this is what they did, ask the follow-up below. Their answer is what counts.
FOLLOW-UP (ask it if they sorted only inside `longest_gap`, or if they never looked at the demo):
"A planner adds an 05:40 on the 7 at the bottom of the sheet. What does the report give as the first
departure?" Correct after a proper fix: 05:40. With the narrow fix: 06:00.

FIXES THAT DO NOT WORK, so you can recognise them: `abs()` on the gap or skipping negative gaps
(still 60, the test still fails). Sorting every departure by time in `parse_rows` or `load` (the gap
test passes, `test_routes_can_be_interleaved` now fails because stops come out in time order instead
of sheet order). Reordering the rows in `timetable.csv` (the test builds its own rows, so nothing
changes, and the next added trip brings the problem back).

WHAT A REWRITE LOOKS LIKE: replacing `longest_gap` with a search for each time's nearest later
neighbour, keeping the lists sorted on insert with `bisect`, or turning the lists into a `Stop` class
with a sorted property. All can be made to work. They are worse here because the cause is one
missing guarantee, and each of these changes many lines to supply it, every one of which then has
to be checked again in a round with minutes to spare. The pairwise search is also quadratic.

"SHOWN TO BE RIGHT" means more than the one test going green: the whole suite run again, the demo
looked at, and ideally one extra case of their own (an early trip appended, or the rows fully
reversed). Ask "what else relies on the same thing?" if they stop at the green test.

## STAGE 4 - trips after midnight (~15 min)
"The night route N9 is being extended past midnight. Add `N9,Harbour,00:00` and `N9,Harbour,00:30`
to the bottom of `timetable.csv`. They are the last two trips of the same night's service as the
23:30, not the first two of the day. Make the report right for N9."

WHAT THEY SHOULD SEE FIRST: with the Stage 3 fix in place the demo prints
`N9  Harbour  00:00  23:30  6  1290 min  over 30`. The times are sorted by the clock, so the two
new trips land at the front. Note for the debrief: on the pristine code the same two rows print the
correct line by accident, because sheet order happened to be service order and the negative gap at
midnight was ignored. Their own fix is what exposed this. Reward anyone who works that out.

THE POINT: an integer meaning "minutes since midnight" cannot say that 00:30 comes after 23:30.
The small, well-chosen change is to the meaning of that integer, in one place: count from midnight
at the start of the service day, so 00:30 is stored as 1470. Sorting, `first`, `last` and the gap
then work untouched, and only `fmt_time` needs `% 1440` to print the clock time. See
`reference_stage4.diff`: a `service_minutes` step in `timetable.py` and one line in `report.py`.
EQUALLY GOOD: doing the shift inside `parse_time`. That breaks `test_parse_time` (`"00:05"` is no
longer 5), and they must change that assertion on purpose and say why. That is fine and worth credit.
WORSE: teaching each consumer about midnight separately (a special sort key, `% 1440` on the gap,
separate logic for first and last). Three places now hold the rule and the next one to be added
will not. Also worse: keying on the route name starting with "N".

FACTS FOR THEIR QUESTIONS (answer only what is asked):
- The service day runs from 04:00 to 03:59. Any time before 04:00 belongs to the end of the previous
  evening's service. No route starts before 04:00.
- The sheet does not change: `HH:MM`, hours 00 to 23. Planners will not write 24:30.
- The report prints clock times as the sheet has them: 00:30, never 24:30.
- The wait is measured across midnight: 23:30 to 00:00 is 30 minutes.
- A stop with trips at 03:59 and 04:00 has them at opposite ends of the service day. The wait is not
  measured across 04:00.
- Row order in the sheet still must not matter. Stop order in the report is unchanged.
- The 30-minute standard applies to night routes like any other.
- Daytime stops must print exactly what they printed after Stage 3.

EXPECTED RESULT when Stage 4 is done correctly. `./run.sh test`: the four original tests pass (or
three plus a deliberately updated `test_parse_time`), plus whatever tests they added. `./run.sh demo`:

    route  stop           first  last   trips  longest wait
    7      Market Square  06:00  09:00  7      30 min
    12     Station        06:15  08:15  5      30 min
    N9     Harbour        22:00  00:30  6      30 min

With `stage4_check.py` copied in as `test_stage4.py`, the reference gives `10 passed`.

## GRADING
- Stated the ordering assumption, and where it lives, before editing  <- the main signal
- Checked the hypothesis with one cheap observation (printed the list, or read `last=450`)
- Fixed it where every consumer benefits, or moved the fix there once asked what else relies on it
- Ran the whole suite and the demo after the fix, not only the failing test
- At Stage 4, asked where the service day starts instead of guessing a cutoff
- Changed what the number means in one place instead of patching each function that reads it
- Said what they did not know (for example how the sheet is edited) and asked
