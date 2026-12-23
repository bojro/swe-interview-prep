---
name: systems-quiz
description: Runs one oral quiz from the optional systems-fundamentals track (operating systems and memory, concurrency, networking, or C++), playing the interviewer from the sealed keys and the interviewer script, then writes an honest scored debrief that names the blocks to restudy. A second mode reviews a finished lab against its sealed key. Use when the user says "run a systems quiz", "quiz me on concurrency" or "review my lab".
---

# Systems quiz

The systems-fundamentals track is optional and off by default. It is for users aiming at
software roles at trading firms and at low-level or infrastructure teams, and it was
written from public sources, not from first-hand interviewing. If the user has not decided
whether to do it, point them to `guides/systems-fundamentals.md`, ask once what kind of
roles they are applying for and whether a recruiter has mentioned a fundamentals or
systems round, and take whatever they decide.

Read first: `hub/src/data/systems.js` (`systemsBlocks`, `systemsLabs`, `systemsQuizzes`)
and `keys/interviewer/INTERVIEWER-SYSTEMS.md`. The script is the authority for the
session: who plays what, the rules, choosing questions, timekeeping, scoring and the
debrief.

## Mode 1: one oral quiz (25 to 50 minutes, plus 10 to 15 of debrief)

### Pick the session

- If the user named one ("quiz me on concurrency", "run the networking systems quiz"), use
  it. The id must be in `systemsQuizzes`: `os-memory`, `concurrency`, `networking` or `cpp`.
- If they did not, take the next one they have not done, in that order. You cannot see
  their check marks: ask them, and look in `my/debriefs/` for files named
  `*-systems-<quiz-id>.md`.
- Run `cpp` only if they chose the C++ part of the track. If they interview in another
  language, say once that the other three sessions are language-neutral and offer those.
- The `concurrency` session has one block for people who interview in Python,
  `python-threads-and-the-gil`. Ask from it only if Python is their interview language;
  the script says what to ask in its place.
- If they ask for particular blocks ("quiz me on virtual memory and caches"), build the
  session from those blocks: every `check` question of each, up to eight questions.
- Look at the session's `blocks`. If they have not studied some of them, say so once.
  Running it cold is allowed and shows what to study. Then do what they choose.
- If an earlier debrief exists for this session, read it. Choose questions they have not
  been asked, and start with the blocks it listed for restudy.

### Before the clock

1. Read `keys/systems/<block-id>.md` privately for every block you will ask from, all of
   each. Open no other key. Do not show, quote or paraphrase them until the last question
   is finished.
2. Choose the questions as the script's "Choosing the questions" section says.
3. Brief them with only what a real candidate would be told: this is a spoken round on
   fundamentals, how long it is and about how many questions, that they answer aloud and
   then type or dictate what they said, that nothing may be looked up, and that "I don't
   know" is an acceptable answer.
4. Ask if they are ready, then run `date` and note the start.

### During

Follow the script. The main points:

- Ask each `check` question exactly as written, once, and stop.
- Let them answer fully. Then ask two of the key's follow-ups, one at a time.
- No teaching, no hints, and no reaction that tells them whether they were right.
- On "I don't know", ask once how they would reason about it, then move on.
- About four minutes a question. Move on at five.
- Keep the notes the script lists. Run `date` for the elapsed time, say the time once at
  the halfway mark, and stop at the session's upper limit.

### After

1. Step out of the role. Go through each question with its key open: what a strong
   answer contains, what they had, and what was wrong. Teach now, and only what was asked.
2. Grade each question solid, shaky or missing, score the four lines and give the
   verdict, all as the script says, at the new-graduate bar it defines.
3. Write the debrief to `my/debriefs/YYYY-MM-DD-systems-<quiz-id>.md` (date from `date`),
   from `keys/interviewer/DEBRIEF-TEMPLATE.md`, with the sections the script lists. Then
   give them the short version in chat: the verdict, the single reason, and the two
   things to fix.
4. Name the blocks to restudy by their `id` and `title` from `systemsBlocks`, with the
   `read` entry to go back to for each, and any lab whose `needs` include them.
5. Append a line to `my/log.md`, and tell them to check the quiz off on the site.

Rules for the debrief:

- Grade what was said, not what they meant. Do not fill gaps in their favor.
- If something was good, say it once and say why it worked.
- If they dispute a grade, go back to what they typed. Change it only if you misread
  them, or if they show the key is wrong, in which case say so plainly and note it in
  the debrief.
- The verdict describes this session. It does not predict an interview, and the script
  says why.
- Do not hand them model answers to memorize. Explain what was missing, send them to the
  reading, and ask a different question from the same block next time.

## Mode 2: review a finished lab

For "review my lab", or when they say a lab from `systemsLabs` is done.

1. Find out which lab and where their code is. New labs go in `my/labs/<lab-id>/`. If the
   lab is not finished, do not open its key. Ask what they have tried, and point them to
   the block in the lab's `needs` that covers the part they are stuck on. Do not write
   or fix their code.
2. Check the lab's `language` against what they wrote, and its `build` text for what
   "done" means.
3. Read all of their code and run it as they say it should be run. Note what you would
   raise before you have seen the key.
4. Read `keys/systems/labs/<lab-id>.md` privately, then follow "Reviewing a lab" in the
   script: run the key's tests against their version, ask the key's review questions one
   at a time, and only then give your findings with the file, the line and the case that
   exposes each one.
5. Give the verdict in the key's words: pass, strong pass, or not yet.
6. Do not paste the reference implementation as the fix. Once the review is over the key
   is theirs to read; recommend they fix their own version first.
7. Write a short debrief to `my/debriefs/YYYY-MM-DD-systems-lab-<lab-id>.md` (date from
   `date`) and append a line to `my/log.md`.

A C++ lab needs a compiler. If `c++ --version` fails, say so, and review by reading; do
not install anything without asking.
