# my/

Everything in this folder is yours. The rest of the kit is the same for everyone.

| File | What it holds | Who writes it |
|---|---|---|
| `me.md` | Who you are, for Claude: your name, what you are preparing for, what is in your plan and how you want to be coached. Claude reads it first in every session. | Claude, at setup, from what it already knows about you and the choices you make there. Edit it whenever you like. |
| `plan.json` | Your start and finish dates, any days off, which optional tracks are on, and how much of each part the plan holds. The daily plan on the site is generated from this. | Claude, at setup, from the tracks and the finish date you choose. Setup does not ask for days off, hours a day or companies; those are added when you bring them up. Tell Claude when something changes, or edit the file yourself. |
| `profile.md` | Your background: school, experiences, numbers, and which experiences could answer which Leadership Principle. Created by the intake. | Claude, from your resume, your GitHub, anything else you point it at, and a short quiz. Every fact says where it came from. |
| `sources/` | Your resume and anything else you want Claude to read about you. | You. Claude keeps a copy of a resume you gave it here only if you say it may. |
| `stories.json` | Your behavioral stories. Starts empty. | Claude, only from what you tell it in a story interview. Nothing is ever invented. |
| `owed.json` | The Leadership Principles you have no story for yet, each with the nearest thing you said. Starts empty. | Claude, at the end of a story interview that found no story. An entry is removed when you tell one. |
| `answers.json` | Your answers to the questions that are about you: tell me about yourself, your resume, why this kind of role, a weakness, a strength, your questions for the interviewer, and why each company. Starts empty. | Claude, in the openers session, only from what you say. |
| `companies/` | One sheet per company that has given you a date: its rounds, what to practise, what you found out about it. Created when you tell Claude about an interview. | Claude, with you. |
| `labs/` | Your code for the systems labs, one folder per lab. Created when you start one. | You. |
| `debriefs/` | One file per mock interview or drill debrief. | Claude, after each session. |
| `log.md` | A running one-line-per-session log. Created on first use. | Claude. |
| `redo.md` | The LeetCode problems that need a redo, one line each: the date, the problem and why. A line ends with `redone` and a date once you have redone it. Created on first use. | Claude, after a review, a hint or the stuck rule. |
| `backups/` | Your check marks and practice grades from the site, copied to `my/backups/` a few seconds after each change, one file per day, while the site is running. Created on first use. | The site, automatically. |
| `kit-id.json` | An id for this copy of the kit. The site keeps your check marks under it. Leave it as it is. | The kit, on first run. |

## plan.json

```json
{
  "name": "first name, optional",
  "start": "2026-12-21",
  "end": "2027-01-18",
  "restDays": ["2026-12-25", "2027-01-01"],
  "hoursPerDay": null,
  "list": "core81",
  "pace": 1,
  "targets": ["one line per company: name, rounds, any date"],
  "due": {},
  "ica": 3,
  "rounds": 5,
  "design": 0,
  "stories": 7,
  "systems": false,
  "cpp": false,
  "add": [],
  "lcStartAt": 1,
  "skip": [],
  "notes": ""
}
```

- `start` and `end` are the first and last day you will practise, inclusive.
- `restDays` are days inside that range with nothing scheduled. It starts empty; tell Claude which days you want off.
- `hoursPerDay` is a daily limit, and only one you gave Claude yourself. It stays `null` otherwise. The hours a day the plan takes come from your dates and what the plan holds, and the Plan page shows them.
- `targets` starts empty. Claude adds a line when you say a company has given you a date.
- `pace` scales the time estimates for new LeetCode problems to your real speed. 1 means the estimates as written, which assume someone new to this kind of problem. Setup starts it from how many problems you have solved before: 1 for under 20, 0.8 for 20 to 100, 0.6 for over 100. After your first ten problems, Claude compares your actual times with the estimates and sets it (1.3 if you run 30 percent over, 0.8 if you are faster).
- `list` is the problem list: `core81` (the Blind 75 with its gaps filled) or `neetcode150`. They share one order, so changing it keeps every check mark.
- `ica` is how many four-level timed problems the plan holds, 0 to 8. `rounds` is how many codebase rounds, 0 to 10; the tools primer comes with them. 0 leaves that part out of the plan. Everything stays on its page either way.
- `design` is how many design rounds the plan holds, 0 to 14. It is 0 unless you asked for the optional design track; the building blocks those rounds need are added with them.
- `stories` is how many behavioral stories the plan asks you for, one a day after the openers. Each is for one of the most-asked Leadership Principles and is named by what happened. They are taken in this order: a mistake you owned (Earn Trust), a disagreement (Have Backbone; Disagree and Commit), something you took on without being asked (Ownership), a deadline under pressure (Deliver Results), something you had to learn fast (Learn and Be Curious), something you changed for the people who use it (Customer Obsession), a decision you made without all the facts (Bias for Action). 7 is all of them and is the default. 5 stops after learning and 3 stops after initiative, for when time is short. Stories you tell outside the plan are kept either way.
- `systems: true` adds the optional systems fundamentals track (operating systems, concurrency, memory, networking), for trading firms and low-level roles. `cpp: true` adds its C++ part.
- `add` puts one specific item into the plan by key, on top of those counts, for example `["ica:job-queue", "ai:webapp-v2"]`. An ICA problem's key is `ica:` plus its id in `engines/manifest.json`; a round's key is `ai:` plus the id in its "run the ... round" line.
- `due` gives a part of the plan a date it must be finished before, for an interview or an assessment deadline: `{ "ica": "2027-01-08" }` puts every ICA sitting on a study day before January 8. The parts are `ica`, `rounds`, `design`, `systems` and `behaviorals`. The LeetCode list has no `due`: it keeps its order, and no date pulls its problems forward.
- `lcStartAt` is the position in your problem list (the `#` column on the LeetCode page) that the plan starts from. Leave it at 1. It is raised only when the plan is restarted part-way through, so that problems already solved are not scheduled again.
- `skip` is a list of plan item keys to leave out, for example `["ica:job-queue", "ai:webapp-v3"]`. `npm run plan -- all` prints every item with its key. A story item's key is `lp:` plus the id of its Leadership Principle (`lp:trust`), the openers session is `open:answers`, and a practice sitting is `beh:` plus its number from 0.

## stories.json

A list of objects, one per story:

```json
{
  "id": 1,
  "title": "short name you will remember",
  "context": "where it happened: a class, club, job, project",
  "oneLiner": "the story in one sentence",
  "opening": "the first sentence you say when you tell it",
  "themes": ["init"],
  "lps": ["own"],
  "also": ["deliver"],
  "fits": ["own:0"],
  "s": "situation", "t": "task", "a": "action (the longest part)", "r": "result, with a number", "l": "what you learned",
  "short": "the thirty-second version, as you said it",
  "numbers": ["every figure in the story, so you say the same one each time"],
  "findOut": ["follow-up questions you could not answer because you do not know the fact yet"],
  "decide": ["follow-up questions that need a decision from you, not a fact"],
  "flags": [{ "line": "a sentence of yours", "heard": "how an interviewer may hear it" }],
  "spokenSecs": 132,
  "status": "draft",
  "told": "2026-12-22"
}
```

- `s`, `t`, `a`, `r`, `l`, `oneLiner`, `opening` and `short` are your words. Claude asks for each and writes down what you said. It does not compose or improve any of them.
- `themes` is what the story is about in plain words: `mistake`, `conflict`, `init`, `deliver`, `learn`, `user`, `judge`, `depth` or `people`. `lps` are the Leadership Principles the story serves best and `also` the ones it can stretch to. Use these ids for the sixteen Leadership Principles: `co own inv right learn hire std big bfa frug trust deep backbone deliver ebe ssbr`.
- `fits` lists the questions you confirmed the story answers, by the id `node hub/scripts/questions.mjs` prints beside each one. The Behaviorals page marks the story "Fits" under those questions and "Could fit" where only the subject matches.
- `findOut` and `decide` are the follow-up questions the story could not answer yet. Say "update story 1" to Claude when you have an answer. Older stories may have a single `gaps` list instead; the page still shows it.
- `flags` are Claude's notes, not yours: a line of the story quoted as you said it, and how an interviewer may hear it. Claude reads them to you and leaves the line alone. Changing it is your decision.
- `spokenSecs` is how long the story ran the last time you told it aloud against the clock. Two to three minutes is the range to aim for.
- `status` is `draft`, `rehearsed` or `polished`.

## owed.json

A list with one object for each Leadership Principle you looked for a story for and did not find one:

```json
{ "lp": "bfa", "nearest": "the nearest thing you said, in your words, or an empty string", "asked": "2026-12-24" }
```

The Behaviorals page shows each one with what to look for. When you tell a story for it, Claude removes the entry.

## answers.json

```json
{
  "about": { "said": "your answer to 'tell me about yourself', as you said it", "spokenSecs": 70, "told": "2026-12-22" },
  "resume": { "said": "", "spokenSecs": null, "told": null },
  "whyRole": { "said": "", "spokenSecs": null, "told": null },
  "weakness": { "said": "", "spokenSecs": null, "told": null },
  "strength": { "said": "", "spokenSecs": null, "told": null },
  "questions": ["a question you want to ask an interviewer"],
  "companies": {
    "Acme": {
      "whyCompany": { "said": "", "spokenSecs": null, "told": null },
      "questions": []
    }
  }
}
```

Every `said` is what you said in the openers session, shortened only by cutting. `spokenSecs` is how long it ran aloud. `whyRole` is why you want this kind of role; a company whose role is different can have its own `whyRole` beside its `whyCompany`. The Behaviorals page shows each answer under its question.
