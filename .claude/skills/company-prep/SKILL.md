---
name: company-prep
description: When the user gets an interview or an assessment at a specific company, builds a one-page sheet for it in my/companies/, moves the matching practice ahead of the date, and says what to do in the days left. Use when they say "I have an interview at X", "I got an OA from X", "prep me for X" or name a company and a date.
---

# Company prep

The plan prepares the user for interviews in general. This is for when one company has
given them a date. The written guide for the user is `guides/company-prep.md`; read it
once so you say the same things it does.

## 1. Get what they know

Ask only for what they have not already said, in one message:

- the company and the role
- the date, or the deadline to take an assessment by
- what the recruiter or the invitation said about the rounds: how many, how long, the
  platform, the language, whether an AI assistant is allowed, whether there is a
  design round

If they do not know the rounds, tell them to ask the recruiter, and give them the
questions from section 1 of the guide to send. Carry on with what you have.

## 2. Look the company up

A web search and the company's own pages are fine. Put nothing about the user in a
search. Find, and note where each came from:

- what the company sells and to whom, and what the team or product in the posting does
- its published values or principles, if it has a page for them
- anything the company itself publishes about its interview process
- one thing it shipped or announced in the last year

Candidate reports on forums are useful for the shape of the rounds. Treat a single
report as an anecdote and say so. Do not copy reported interview questions into the
sheet as if the company had confirmed them.

## 3. Write the sheet

Create `my/companies/<company>.md`:

```markdown
# <Company>, <role>

Date: YYYY-MM-DD (or "assessment due by ...")
Last updated: YYYY-MM-DD

## Rounds
What they were told, and by whom. Mark anything that came from a forum as unconfirmed.

## What to practise, in order
Each line is something in this kit, with how many and by when.

## About the company
What it sells, the team, one recent thing. Sources linked.

## Their values, and my stories
One line per value: which of the user's stories fits, or "none yet".

## To prepare
- Why this company:
- Why this role:
- Three questions to ask:

## Still to find out
Questions for the recruiter.
```

Fill "What to practise" from the table in section 5 of the guide. Do not write "Why this
company", "Why this role" or the questions yourself. Run the `openers` skill for
this company ("my why <company>"), which asks the user and saves their words in
`my/answers.json`, then copy what they said into the sheet.

For "Their values, and my stories", read `my/stories.json` and match by what happened
in each story. Where nothing fits, write "none yet" and do not stretch one.

## 4. Move the practice ahead of the date

In `my/plan.json`: add the company to `targets` with its date, and set `due` for the
parts its rounds need (`ica`, `rounds`, `design`, `systems`, `behaviorals`). If a round
needs a track that is off, say so and ask whether to switch it on.

- **When the rounds are not known yet**, set only `behaviorals` in `due`. Put the
  question for the recruiter under "Still to find out" in the sheet. When the
  recruiter answers, come back to this step and set `due` for the other parts the
  rounds need.
- **The LeetCode list does not move with a `due` date.** There is no `due` for it: the
  list keeps its order, and no date pulls its problems forward. For a coding round,
  the practice to add is the company's tagged problems, as section 3 of the guide
  says. They do those on top of the day's list problems, and keep going with the list.
  Say this plainly, so they do not expect the plan to bring list problems forward.
- **Offer the interview day itself as a rest day.** If they take it, add the date to
  `restDays`.

To see what a `due` date or a rest day does before writing it, run the summary with
`--set` (`npm run plan -- summary --set due.behaviorals=2027-01-05`); `reflow-plan`
has the rules for it. Then write the change, run `npm run plan -- summary` and tell
them what the days before the date now hold, and the heaviest day in the whole plan: a
`due` date pulls one part forward, and the list problems that make room for it land on
later days. If the load is more than they can do, say it with the numbers and let them
choose what to drop.

## 5. Say what the remaining days are for

Three or four lines, most useful first, taken from the sheet. Offer the two sessions
that fit: "run a recruiter screen for <company>" and "run a behavioral mock". If they
have LeetCode Premium, remind them of the company tag, sorted by frequency over the
last six months.

## Afterwards

When they come back from the interview, ask what was asked and how each part went, and
add it to the sheet under a new heading with the date. If there is a next round,
update "What to practise".

Append a line to `my/log.md` each time.
