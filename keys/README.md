# keys/ (sealed)

Everything in this folder is something a candidate must not see before the attempt it belongs to: answer
keys, the requirements and tickets that are handed over mid-round, interviewer scripts, stage scripts,
design-round notes, reference solutions and grading rubrics. If you are the candidate, do not browse
here; a drill you have read the key for is a drill you can no longer take cold. If you are the coach
session, open a key only for the round you are running, only in the role the script in `interviewer/` gives
you, never quote from it before the script says to, and for `bugfix-repo` do not open the key at all until
the attempt is over. After an attempt, the key for that drill is fair game for review.

| Folder | Holds | Belongs to |
|---|---|---|
| `interviewer/` | `INTERVIEWER-A.md` (API repair), `INTERVIEWER-B.md` (web app), `INTERVIEWER-EXTEND.md`, `INTERVIEWER-DESIGN.md`, `INTERVIEWER-SYSTEMS.md`, `PROCTOR-BUGFIX.md`, `DEBRIEF-TEMPLATE.md` (blank) | all interviewer-run rounds |
| `bugfix-repo/` | `ANSWERS.md` | `engines/ai-assisted/bugfix-repo` |
| `api-repair-1/` `api-repair-2/` | `ANSWERS.md`, `PART2.md` (handed over around minute 35) | `engines/ai-assisted/api-repair-N` |
| `webapp-v1/` `-v2/` `-v3/` | `ANSWERS.md`, `TICKET.md` (handed over at minute 12) | `engines/live-codebase/webapp-vN` |
| `extend-1-timetable/` `extend-2-cache/` `extend-3-retry/` | `STAGES.md` and reference solutions | `engines/live-codebase/extend-*` |
| `system-design/` | one file of interviewer notes per design round | the optional design track (`guides/system-design.md`) |
| `systems/` | one file per building block with what a strong answer to its check questions contains, and `labs/` with reference solutions | the optional systems track (`guides/systems-fundamentals.md`) |
| `build-from-prompt/` | `RUBRIC.md` (script and rubric), `FOLLOW-UPS.md` | `engines/ai-assisted/build-from-prompt` |
| `ica/<problem>/solutions/` | reference solutions, level 1 to 4, for the eight timed-assessment problems | `engines/ica` |
