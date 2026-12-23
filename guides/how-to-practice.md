# How to practise

The short version of everything the site assumes. Read it once on day one.

## The three rules

1. **AI off for LeetCode and ICA.** No assistant and no autocomplete while you solve. An
   interview gives you neither, and practice that leans on them measures nothing. Claude
   reviews your solution after it is accepted.

2. **The 45-minute stuck rule.** If 45 minutes pass with no progress, stop. Read a
   solution (the NeetCode video or the LeetCode editorial), close it, write it again from
   memory. A hard problem that eats a whole day teaches less
   than three mediums.

3. **Out loud.** Before you type, say the approach and its time and space cost. Speak
   every behavioral answer. Interviews are spoken, and an answer you have only thought
   through is not prepared.

## A normal day

The Plan page is the list: today's day is open, and every other day is below it. A typical day is:

- two to five problems from the list, in order
- every few days, one long block: an ICA sitting (ninety minutes, one go) or a codebase round
- on the first day, your openers: Claude asks for "tell me about yourself" and the
  other answers about you, and keeps what you say (twenty-five to forty-five minutes)
- then, in the first week, one story a day. Each is for one of the most-asked Leadership
  Principles and is named by what happened ("a mistake you owned"). You read the
  Leadership Principle, tell Claude the story, then tell it again against the clock
  (forty to eighty minutes)
- after that, every few days, five of the most-asked behavioral questions out loud, on
  the site or with Claude ("ask me questions 1 to 5")

Do the problems first, while you are fresh. Do the behavioral items last; they are short and
do not need a clear head.

## Working one problem

1. Open the problem cold. Nothing in the kit teaches a solution first, on purpose: you
   learn a pattern by trying it and getting it wrong. Two hints are there if you want
   them, both closed until you open them: one for the section and one for the problem.
2. Start a timer when you open the problem, then read it. Say the brute-force answer
   and its cost out loud.
3. Say the better approach and its cost. If you cannot, think for up to twenty minutes
   before asking Claude for a hint.
4. Write it. Run it on the examples and on one case you made up (empty input, one
   element, all the same).
5. Submit. When it is accepted, stop the timer and check the problem off. Then ask
   Claude to review it, and say how many minutes it took. Claude uses those minutes to
   correct the plan's time estimates to your pace.

A problem counts as solved when your own code is accepted, not when you understand
someone else's.

When you finish the last problem of a section, the LeetCode page opens that pattern's
notes: its variants, edge cases and common mistakes. Read them against what you found
yourself, then tell Claude the pattern, two signs that a new problem needs it, and the
mistake you made most. That recap is an item in the plan and takes five to ten
minutes.

## When a problem is not learned yet

A problem is not learned if you needed the stuck rule, needed more than a nudge from
Claude, or could not explain why it works. The fix is to solve it again a few days later
from an empty file, with no notes, in ten to fifteen minutes. The plan does not schedule
this. Claude keeps the list of problems that need a redo in `my/redo.md`, with the date
and the reason for each. When you have redone one, tell Claude and tick its Redo box on
the LeetCode page.

## When you fall behind

You will, at some point. Tell Claude "I'm behind" and it will re-flow the plan around
what you have done.

## Where your things are

- Check marks: in your browser, copied to `my/backups/` a few seconds after each change,
  one file per day, while the site is running. Use Export at the bottom of any page before clearing browser data
  or changing browser.
- Problems that need a redo: `my/redo.md`.
- Your dates and what your plan holds: `my/plan.json`.
- What Claude knows about your background: `my/profile.md`.
- Your stories: `my/stories.json`. The ones you still owe: `my/owed.json`.
- Your answers about yourself: `my/answers.json`.
- Notes from every mock and drill: `my/debriefs/`.
