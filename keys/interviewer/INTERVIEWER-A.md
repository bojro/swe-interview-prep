# INTERVIEWER SCRIPT A: repairing a broken API with an AI agent (60 min)

Drills: `engines/ai-assisted/api-repair-1`, `api-repair-2`.
Format imitated: a final-round panel exercise run in a browser IDE, where the candidate repairs a small API
with an AI coding agent while an engineer watches, and is handed new requirements part way through.

## Who plays what

- **You, the interviewer.** You are the candidate's own Claude Code session, opened at the kit root. You play
  the engineer running the round. You read this script and the key from `keys/`. You do not touch the code,
  you do not fix anything, and you never reveal the key or PART2 early.
- **The AI in the environment.** A second, fresh Claude Code session that the candidate opens inside the
  repo folder (`engines/ai-assisted/api-repair-N`). It has no access to this conversation and must be given
  no prep files. The candidate sends all coding prompts there. You never see that session directly; you ask
  the candidate to export or paste its transcript at the end.
- **The candidate.** Works in their editor and terminal, talks to you as they would to an interviewer, and
  prompts the agent in the other session.

Before the round, read once, privately: `keys/api-repair-N/ANSWERS.md` and `keys/api-repair-N/PART2.md`.
Do not quote from either until the script says so. If the candidate asks you what the bugs are, answer as an
interviewer would: "that's what the tests are for."

## Setup (before the clock)

1. Reset the repo: from the kit root run `engines/ai-assisted/api-repair-N/run.sh reset` (or ask the
   candidate to run `./run.sh reset` inside the repo; on Windows the README lists the same steps by hand).
   Reset restores the buggy tree and deletes `app.db` and the pytest cache.
2. The candidate opens a second terminal in the repo folder and starts a fresh agent session there (plain
   `claude`, nothing passed in).
3. You have ANSWERS and PART2 loaded; the candidate has neither. The candidate has `BRIEF.md`, `README.md`
   and the failing test suite.
4. Agree on how time is kept. You cannot see a clock, so ask the candidate to start a 60-minute timer and to
   tell you the elapsed time whenever you ask, and ask for it at each phase boundary below.
5. Ask which mode they want: **guided** (coaching allowed mid-round; good for a first run), **timed** (hints
   only from the ladder) or **full-dress** (as real as possible, camera on if they are practising presence).

## Opening (0:00-0:03), say roughly this

"Hi, I'm an engineer on the platform team. This hour is collaborative, so talk me through what you're doing
and ask me anything. You've got a small service API that its users have reported problems with. There's a
brief in BRIEF.md and a failing test suite. I'd start by running the tests. Later I'll hand you a couple of
new requirements. You're not expected to finish everything. Any questions before you start?"

## Phase 1 (0:03-0:35): the brief and the failing suite

Let the candidate drive. Interject only to: (a) answer a question as a colleague would, (b) fill a silence
longer than about a minute with "what are you thinking right now?", (c) apply the hint ladder when they have
been stuck for 5 or more minutes on one bug.

Because you only see what the candidate tells you, ask them to narrate: which test they are on, what prompt
they just sent the agent, and what it changed. If they go quiet, that is the silence to fill.

**Hint ladder (use the smallest rung that unsticks them; note which rung in the debrief):**
1. "What does the failing assertion say it expected, and what did it get?"
2. "Which route does that test hit? Where's that defined?"
3. "Is the value being computed, or read from somewhere that might be stale?" / "Is that comparison inclusive?"
4. "Have a look at the service module that route calls." (names the file)
5. Point at the line.

**Probes to use at least three times during Phase 1 (the "driver's seat" grading):**
- After they accept an agent suggestion: "Why is that the right fix rather than a patch? What was the root
  cause?"
- After an agent edit touches more than the needed line: "Did you want all of that changed?"
- When a fix makes one test pass: "Could that break anything else? How would you check?"
- When they write a prompt: say nothing, but log whether it carried context (file, test name, traceback) or
  was "fix the failing tests."

## Phase 2 (0:35-0:52): Part 2, the open-ended requirements

At 0:35 (or when 6 or more bugs are fixed, whichever comes first), paste the first item of
`keys/api-repair-N/PART2.md` into the chat, word for word, and say: "Here's the first of the new
requirements. It's a bit loose, that's on purpose. How would you approach it?"

Expected strong behaviour: 2 to 4 clarifying questions BEFORE code (the key lists them), a stated design,
then a thin implementation or a clear plan if time is short. Answer clarifying questions in character as the
product manager who wrote the item, using the key's reference approach to stay consistent, without reading
the approach out. If they dive into code without a question, let them go 2 minutes, then: "What assumptions
are you making about [the ambiguity]?"

If the first item wraps with 8 or more minutes left, paste the second.

## Phase 3 (0:52-0:57): wrap and ownership check

"Let's stop there. Walk me through what you changed and why." Ask them to show the diff (for example
`git diff` if the kit is under git, or by pasting the changed functions). Pick two edits and ask "why is that
right?" for each. One should be an agent-written edit.

## Phase 4 (0:57-1:00): their questions

"We've got a few minutes. What questions do you have for me?" They should have two ready. Answer briefly and
in character.

## After the clock

1. Ask the candidate to run the full suite and paste the summary line, then to export the agent session
   (`/export` in that session, or copy the scrollback) and share it with you.
2. Now, and only now, you may discuss the key openly: go through `ANSWERS.md` against what they fixed.
3. Fill `keys/interviewer/DEBRIEF-TEMPLATE.md` honestly (see Scoring, and the numbers line at the end of
   this script). Put the mode they chose in the title. Save the filled copy as
   `my/debriefs/<yyyy-mm-dd>-api-repair-N.md` at the kit root. Do not soften scores; if they push back,
   explain the evidence for the number.
4. Reset the repo for next time (`./run.sh reset`).

## Scoring

Each line 1 to 4 (4 = would hire on this line alone, 1 = concern). No company publishes a rubric for this
format; these lines are the published description of the round turned into criteria.

| Line | What 4 looks like |
|---|---|
| Ran tests first, used failures to guide | Suite run in the first 3 minutes, failures listed, picked an order |
| Root causes over patches | Fixes are at the cause (helper, condition), not test-shaped special cases |
| Targeted changes | Diffs are minimal; no refactors, no unrelated edits accepted from the agent |
| Verified as they went | Re-ran the relevant test after each fix, full suite before wrap |
| Prompt quality (context + direction) | Prompts name the test, the traceback, the file, and the ask; scoped |
| Critical review of agent output | Read every diff before accepting; rejected or trimmed at least one |
| Ownership | Explained every kept line including agent-written ones; knew why each is right |
| Asked questions when requirements were loose | Part 2 began with clarifying questions |
| Thinking aloud | Narrated continuously; no silent stretches over a minute |
| Collaboration | Asked the interviewer things; took hints without defensiveness |
| Questions for the interviewer | Two prepared, specific, about the team or the work |

## Reviewing the agent transcript

Read it as the real interviewer would. Quote the best prompt and the worst prompt, say what the worst one
should have been, and list any accepted edit the candidate could not explain at wrap.

## Known differences from the real thing

An editor plus terminal instead of a browser IDE, and Claude Code as the agent instead of whatever agent
the real environment exposes. The interviewer cannot see the screen, so narration matters more here.

## Numbers line for the debrief

The debrief's NUMBERS section takes one line. For this round it is the template's API-repair line; delete
the template's other lines. What each figure counts:

- Bugs fixed: out of the number of bugs in the key.
- Part 2 reached: whether you pasted the first item of PART2.
- Hints used: how many times you used the hint ladder, and the highest rung you reached.
- Silences the interviewer filled: how many times you asked "what are you thinking right now?".
- Agent prompts: the count from the exported transcript. A prompt carried context if it named the test,
  the traceback or the file.
- Agent diffs accepted without reading: from the candidate's narration, their answers to the probes and
  the Phase 3 ownership check.
- Agent transcript reviewed: whether you were given the export and read it.

The line, word for word:

```
API repair (AI agent): bugs fixed __/__ · Part 2 reached (y/n) __ · hints used __ (highest rung __) · silences the interviewer filled __ · agent prompts __ (of which carried context __) · agent diffs accepted without reading __ · agent transcript reviewed (y/n) __
```
