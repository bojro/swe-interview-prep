# SWE Interview Prep

An interview-prep kit for software-engineering internships and new-graduate roles. It
runs on your own computer: a small website that holds your plan and your progress, and
[Claude Code](https://claude.com/claude-code) as your coach and mock interviewer.

You clone it, open Claude Code in the folder, and say "set me up". Claude shows you what
each finish date costs in hours a day, you pick one, and it builds a day-by-day plan
back from that date. From then on that copy of the kit is yours.

It covers the interviews: coding, online assessments, codebase rounds, behaviorals, and
optionally design and systems. It does not cover getting them (resumes, applications,
referrals).

## What is in it

| Part | What you do | Size |
|---|---|---|
| LeetCode | A problem list in solving order, with a pattern guide per section. Each problem has a difficulty rating and a time estimate. Choose the Core 81 (the Blind 75 with its gaps filled) or the NeetCode 150. | 50 to 109 hours for the 81, 96 to 206 for the 150, counting the review of each problem |
| ICA | Timed four-level problems in the format of CodeSignal's Industry Coding Assessment, in a local engine that grades each level. Eight problems. | 90 minutes each |
| Codebase rounds | Small real repositories to fix, extend or build in. Five formats: three give you an AI assistant and grade how you use it, two allow none. Ten rounds, with a primer on the tools they assume. | 45 to 75 minutes each |
| Behaviorals | Your answers to the questions every interview opens with, a story bank that Claude fills by interviewing you (one story for each of the most-asked Leadership Principles, named by what happened), and 111 questions to answer out loud and grade. | about 7 to 13 hours |
| Design (optional) | Class-design and system-design rounds with Claude as interviewer. Off unless you switch it on; most intern and new-graduate loops have no design round. | 14 to 28 hours |
| Systems (optional) | Operating-system, concurrency, memory and networking fundamentals, with a C++ part, for trading firms and low-level roles. Off unless you switch it on. | 12 to 26 hours |

The default plan (Core 81, three ICA problems, five codebase rounds, your openers,
seven stories for the most-asked Leadership Principles and the 34 most-asked behavioral
questions) comes to 70 to 139 hours: about three and three quarter hours a day over
four weeks, or two and a half over six. Setup shows you that table and you choose the
finish date.

## Start

You need a computer and Claude Code (the desktop app or the command line). You do not
need to know the terminal: Claude installs what the kit needs, starts the site and runs
the rounds for you. The kit uses [Node.js](https://nodejs.org) 20.9 or newer,
[Python](https://www.python.org) 3.12 or 3.13 and git; if one is missing, Claude says
which and walks you through installing it.

1. Clone this repository, or download it as a zip and unpack it.
2. Open the folder in Claude Code (in the desktop app, choose the folder; in a terminal,
   run `claude` inside it).
3. Say: **set me up**

The site runs on that computer and is opened in its browser. You can talk to Claude from
your phone if your session allows it, but the site and the timed rounds are used on the
computer.

Setup takes ten to fifteen minutes. Claude checks your machine and starts the site. It
asks which optional tracks you want switched on (design, and systems fundamentals for
trading firms and low-level roles), then how long you want to take. It works the plan
backwards from that and shows you what each timeline costs in hours a day until you
pick one. Every choice can be changed later by telling Claude. It writes what it knows
about you to `my/me.md` and the plan to `my/plan.json`, and every later session starts
by reading them.

It then offers to learn your background from your resume and your GitHub, so that the
behavioral sessions start from your real experience. That takes another thirty to
forty-five minutes. You can do it later, do part of it, or decline. There is also a
five-minute version: your resume, a list of what you have worked on, and two questions
about each of the three most recent.

After setup, each day: open Claude Code in the folder and say "start the site", or run
it yourself:

```
npm start
```

This opens the site at http://localhost:5173 and starts the ICA engine. If another
program is using either port, it says so and uses the next free one. Stop both with
Ctrl+C.

## How you use it

The site shows the plan. Today's day is open, and each item links to where you do it.
Your check marks are saved in the browser.

Claude Code, opened in the same folder, does the parts a website cannot. Things to say
to it:

| Say | What happens |
|---|---|
| "review my solution" | A review of a problem you solved, the way an interviewer would give it |
| "I'm stuck on Two Sum" | One hint at a time. It does not give the answer |
| "review my ICA" | Ten minutes on how your first-level design held up |
| "run my openers" | Claude asks for "tell me about yourself" and the other answers about you, and keeps your words |
| "my story for Ownership" | Claude interviews you, saves the story in your words, then times you telling it |
| "ask me questions 6 to 10" | Five of the most-asked behavioral questions, each one graded |
| "run a behavioral mock" | Thirty minutes with follow-up questions, then a scored debrief |
| "run the api-repair-1 round" | Sets up a codebase round and plays the interviewer |
| "run a design mock" | A timed design interview from the optional track |
| "run a systems quiz" | An oral quiz on one area of the optional systems track |
| "turn the design track on" | Adds or removes an optional track; the plan re-flows |
| "run my intake" | Reads your resume and GitHub, then quizzes you on each experience |
| "I have an interview at Acme on the 14th" | A sheet for that company, and the matching practice moved ahead of the date |
| "I'm behind" | Re-flows the plan around what you have done |

Read `guides/how-to-practice.md` on day one. It is one page. When a company gives you a
date, read `guides/company-prep.md`.

## What Claude will not do

The instructions in `CLAUDE.md` hold Claude to a few rules, because practice that
breaks them does not transfer to an interview.

- It does not solve list problems or ICA levels for you. Before your own solution is
  accepted you get hints, one step at a time, and only when you ask. (The pattern guides
  work some of each section's problems as examples; the list marks those, and for them
  the exercise is to write the solution from memory.)
- It does not write your behavioral stories or your answers about yourself. It asks
  questions and records what you say. A story someone else wrote falls apart on the
  third follow-up question.
- It does not show you an answer key before you have attempted the round.
- It grades the way an interviewer would, and does not raise a score because you
  disagree with it.

## Your data

Everything about you lives in `my/`: your plan, your profile, your stories and answers,
the debriefs Claude writes. That folder is created on first run and is not part of the git
repository, so it cannot be committed or pushed by accident.

Claude reads your resume and anything else only when you point it at a file. The only
network requests Claude makes for you are reading your public GitHub and pages you ask
it to open.

The kit itself uses the network for two things, and both are downloads:

- Setup downloads packages. `npm start` installs what the two sites need the first time
  it runs, and each codebase round installs its own Python packages the first time it is
  set up.
- An ICA sitting loads its code editor from a public CDN (cdn.jsdelivr.net) each time
  the page opens, so you need an internet connection to sit one.

Nothing about you is sent by either. The site keeps your check marks in your browser,
and the ICA engine keeps your runs in `.open-gauntlet/runs/` in your home folder.

Check marks are stored in your browser and copied to `my/backups/` a few seconds after
each change, one file per day. Use **Export backup** at the bottom of any page before
you clear browser data or change browser.

## What has been tested

- On macOS, two simulated first-time users were taken through every part from a clean
  copy: setup, LeetCode coaching, the openers, a story interview, behavioral practice and
  a mock, company prep, changes to the plan, an ICA sitting, codebase rounds, design
  rounds, systems quizzes and a lab review. What those runs found was fixed.
- All eight ICA problems and all ten codebase rounds were run from a clean copy, and
  each answer key was applied to check that it passes.
- No real candidate has used the kit from start to finish yet. Simulated users do not
  get tired, confused or bored the way people do.
- Linux and Windows have commands written for them that have not been run yet.
- The time estimates were calibrated against public data (published per-problem
  durations, acceptance rates, two studies of students) and against measurements of the
  kit itself. People differ by about a factor of two, so Claude rescales them to your
  pace after your first ten problems.
- The design and systems tracks were written from public sources and not from first-hand
  interviewing. Their pages list them. Every answer key in the systems track was
  reviewed for technical errors and every reading was opened and checked against what
  the kit says about it.

If something breaks on your machine, open an issue with the command and the output.

## The folders

```
CLAUDE.md   Claude's instructions for this folder
my/         yours; created on first run, never in git
hub/        the website
engines/    the ICA engine and the codebase rounds
keys/       answer keys and interviewer scripts (sealed, see below)
guides/     how to practise, the tools primer, company prep, the design and systems guides
templates/  blank versions of the files in my/
scripts/    start, check, and a prose checker for contributors
```

`keys/` holds the answers and the scripts Claude interviews you from. A round only
works once as a test: if you read its key first, you have used it up.

## Credits

- The ICA engine in `engines/ica` is [Open Gauntlet](https://github.com/spartypkp/open-gauntlet)
  by Will Diamond, under its MIT license. Two of its problems are included; the other
  six here were written for this kit. `engines/ica/KIT-NOTES.md` lists what was changed.
- The problem lists are the public Blind 75 and
  [NeetCode 150](https://neetcode.io/practice). This repository holds problem names and
  links only. You solve them on [LeetCode](https://leetcode.com).
- The Leadership Principles are Amazon's. The site shows
  [Amazon's published wording](https://www.amazon.jobs/content/en/our-workplace/leadership-principles)
  of each, linked to its source, beside a plain-English reading.
- The order of steps in a design round follows the delivery frameworks published by
  [Hello Interview](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery)
  and in Alex Xu's System Design Interview. The problems and the interviewer notes were
  written for this kit.
- The design and systems tracks link to free reading by other people (Hello Interview,
  ByteByteGo, Operating Systems: Three Easy Pieces, learncpp.com, cppreference and
  others). Each page lists its sources. Nothing from them is copied here.
- The site's look follows the documentation site of Stripe. No Stripe assets are used.

This project is not affiliated with or endorsed by Amazon, CodeSignal, LeetCode,
NeetCode, Hello Interview, ByteByteGo, Stripe or Anthropic.

## Contributing

Issues and pull requests are welcome. Two things to know before you write one:

- Nothing that gives away a round may go under `engines/`. Answers live in `keys/`.
- `npm run lint:prose` counts the sentence patterns that make text read as
  machine-written. Run it on what you write.

## License

MIT. See `LICENSE`.
