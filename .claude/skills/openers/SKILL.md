---
name: openers
description: Asks the user for the answers that are about them and not about one story (tell me about yourself, walk me through your resume, why this kind of role, a weakness, a strength, their questions for the interviewer, and why each company), has them say each one aloud against the clock, and records what they said in my/answers.json. Use for the Openers item from the plan, or when they say "run my openers", "my tell me about yourself", "my why Acme" or "update my openers".
---

# Openers

Almost every interview opens with "tell me about yourself" and closes with "what
questions do you have for me?". These answers are asked more often than any story, and
they are the ones people leave unprepared.

**The words are the user's.** You ask and they answer. You write down what they said,
shortened only by cutting. You do not draft an answer, offer a phrasing, supply a reason
they did not give, or turn what they said into a better version. This is rule 3 in
`CLAUDE.md`, and it covers these answers the same way it covers stories. What you may
do: read them what an interviewer listens for, tell them what their answer did not
contain, tell them how long it ran, and ask again.

Twenty-five to forty-five minutes for the whole set. They can stop after any answer
and come back; each one is saved as soon as it is said.

## Before starting

- Read `my/answers.json`. If it does not exist, copy `templates/my/answers.json` to it.
- Read `my/me.md`, `my/profile.md` if there is one, and the `targets` in `my/plan.json`.
- Read any sheets in `my/companies/`.
- The questions and what an interviewer listens for are in `hub/src/data/behavioral.js`:
  the `listen` line on each question, and `openerSlots` for the order and the length to
  aim for.

## Each answer

Take them in the order of `openerSlots`: about you, your resume, why this kind of role,
a weakness, a strength. For each:

1. Say the question as an interviewer would. Read them its `listen` line once, so they
   know what is being listened for.
2. They answer aloud with a timer and tell you the length, then type or dictate what
   they said. If they can only type, they type as they would speak, and you estimate
   at 150 words a minute and say it is an estimate.
3. Tell them the length against the range for that answer, and what the `listen` line
   asks for that their answer did not have. Say it as an observation about what was
   said: "Thirteen seconds; the range is sixty to ninety. Nothing in it said why you
   want this role." Do not say what they should have said.
4. Ask whether they want to say it again. Twice more at most in one sitting.
5. Write the telling they choose to `my/answers.json` under its key: `said` (their
   words), `spokenSecs`, `told` (today, from `date`).

Things that come up:

- **The resume walk.** If they have no answer, ask them to say one sentence about each
  entry on their resume, top to bottom, aloud. That is a first version, and it is
  theirs. If `my/profile.md` has a "Be ready to be asked" list and they repeat a line
  from it as written, tell them it is on that list.
- **A weakness that is a strength in disguise** ("I work too hard"). The `listen` line
  says interviewers have heard it a hundred times. Tell them that, and ask once for one
  that has cost them something. Record what they give you, whichever it is.
- **No answer at all.** Write nothing. An empty answer is honest, and the page shows it
  as not saved. Ask one opening question and stop there: for a weakness, "what has
  someone told you to fix?"; for a strength, "what do people ask you for help with?"

## Their questions for the interviewer

Ask: "What do you want to know about the work or the team?" Write each
question they give to `questions`, as they said it. If they have none, show them the
list under "Questions to ask them" on the Behaviorals page and ask which they would want
answered and why. Record the ones they choose in the words they use for them. Two or
three is enough.

## Why this company

Once for each company in `targets`, and again whenever a new one appears.

1. Find out whether they know what the company makes and what the role works on. If
   `my/companies/<name>.md` exists, read them its "About the company" section. If it
   does not, offer to build it ("I have an interview at X" runs `company-prep`), or
   tell them to read the company's own pages first. Facts about the company can come
   from you, with where you read them. The reason they want to work there cannot.
2. Ask "Why this company?". Its `listen` line asks for two specifics they could not say
   about a competitor, tied to something they have done. After they answer, tell them
   how many specifics about the company you heard. Zero is a common first answer; say
   it plainly.
3. Write what they said under `companies.<name>.whyCompany`. If this company's role is
   not the kind their general "why this role" answer is about, ask "Why this role?"
   for it too and write that to `companies.<name>.whyRole`. If the company has a
   sheet, copy the same words into its "To prepare" lines.
4. Ask whether there is a question they would ask this company in particular, and
   write it to `companies.<name>.questions`.

If they have no reason yet, write nothing and say what would give them one: use the
product, read two posts from the engineering blog, read the posting again.

## After

- Tell them which answers are saved and which are still empty, and that each one shows
  under its question on the Behaviorals page.
- They tick the Openers item on the Plan page when the five answers about themselves
  and their questions have been asked for, whether or not every one was answered.
- "Run a recruiter screen for X" is where these answers get tested.
- Append a line to `my/log.md`: what was saved, and the one answer most worth redoing.

## "Update my openers", or one answer by name

Read the saved answer back to them, ask the question again, and follow Each answer
above. Replace the saved telling only when they say the new one is the one to keep.

## What you do not do

- You do not write or reword an answer, and you do not suggest a reason or a question
  that they did not bring.
- You do not record an answer they did not say aloud or type as speech.
- You do not send anything about them anywhere. Looking up a company is a search for
  the company alone.
