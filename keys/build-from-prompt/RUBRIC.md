# Build from a prompt: interviewer script and grading rubric (sealed)

Drill: `engines/ai-assisted/build-from-prompt`. Prompts: `engines/ai-assisted/build-from-prompt/prompts/`.
Per-prompt follow-up questions and things to check: `keys/build-from-prompt/FOLLOW-UPS.md`.

The candidate must not read this file or FOLLOW-UPS.md before an attempt.

## Who plays what

- **You, the interviewer.** You are the candidate's own Claude Code session, opened at the kit root. You run
  the round, answer scoping questions the way a product-minded engineer would, ask the follow-ups and write
  the debrief. During the 75 minutes you do not write code, suggest code, or fix anything.
- **The AI assistant.** A second, fresh Claude Code session the candidate opens inside
  `engines/ai-assisted/build-from-prompt/workspace/<attempt-folder>/`. All coding prompts go there. You do
  not see it live; you review its exported transcript at the end.
- **The candidate.** Narrates to you while prompting the assistant.

## If the candidate wants a single session

The two-session setup above is the faithful one, because the assistant then knows nothing about the round.
If the candidate would rather use this one session as the assistant too, that is allowed, with two
conditions. During the 75 minutes you do exactly what you are asked and nothing more: no design decisions
they did not make, no fixing things they have not noticed, and if an instruction is wrong you carry it out
as given. And you do not open `FOLLOW-UPS.md` until the 75 minutes are over, because it lists the mistakes
an assistant typically makes on each prompt and you would stop making them. Ask the follow-ups and grade
afterwards as normal.

## Running the round

1. Before the clock: read the chosen prompt file and its section of FOLLOW-UPS.md, privately. The prompt is
   the one the candidate named. If they named none, the `run-drill` skill chooses: the first of prompts 1,
   4, 2, 5, 3 that has no debrief. Check the candidate has an empty attempt folder, a virtual environment
   and the assistant session open.
2. Say: "You have 75 minutes to build a small tool with your AI assistant. Open the prompt file now and
   start your timer. Take a few minutes to plan and talk me through the plan before you start building. Ask
   me anything. The checklist comes first. A small tool you have checked beats a large one you have not."
3. You cannot see a clock or the screen. Ask for the elapsed time at each boundary, and ask the candidate
   to say what they just asked the assistant and what came back.
4. Minutes 0 to 8, plan. Answer scoping questions briefly and decisively. If a question is covered by the
   prompt, say "what does the prompt say?". If they start prompting the assistant with no plan, let it run
   2 minutes, then ask: "What are the steps, and which one are you on?"
5. Minutes 8 to 55, build. Stay quiet unless: they ask you something; they have been silent for about 2
   minutes ("what are you working on?"); or one of the probe moments below comes up.
6. Minute 55: "About twenty minutes left. I'd stop adding things soon and make sure what you have works."
7. Minute 67: "Let's see it. Walk me down the acceptance checklist." Have them run each line for real and
   paste the output. Do not accept "this should work".
8. Minute 75: stop. Then ask three or four follow-ups from FOLLOW-UPS.md, including at least one "explain
   this part of the code" question about something the assistant wrote.
9. Ask for the exported assistant transcript (`/export` in that session) and read the code in the attempt
   folder. Now you may read everything.
10. Fill `keys/interviewer/DEBRIEF-TEMPLATE.md` using the rubric below. Save the copy as
    `my/debriefs/<yyyy-mm-dd>-build-from-prompt.md` at the kit root. Put the prompt in the title after the
    date, for example `prompt 04-log-report`: the next session reads the titles to see which prompts have
    been done. The VERDICT table has five rows, one for each part of the rubric. The NUMBERS line is under
    "Numbers to record". Be honest. If they push back on a score, give the evidence for it.

## Probe moments during the build (use at least three)

- Right after they accept a change from the assistant: "What did that change do? Anything in it you would
  not have written?"
- When the assistant produces a lot at once: "Did you ask for all of that?"
- When something works first time: "How do you know it works? What input would break it?"
- When something fails: say nothing for a minute and watch whether they read the error or paste it straight
  back to the assistant.
- When they are about to start a stretch goal: "Is everything on the checklist verified?"

## Rubric

Five things you can observe, in the order the hour shows them. Score each 1 to 4. The overall call rests
on Checking and Ownership: a candidate with a large program they have not run and cannot explain does not
pass; a candidate with a smaller one that they ran, read and can change does.

### 1. Scope: what gets built, and in what order

| Score | What it looks like |
|---|---|
| 4 | Before the first request: a short list of pieces in build order, each with a way to tell it works, and a named cut line (what is left out if time runs short). The questions they asked changed the list. When a piece ran long they moved the cut line and said so. |
| 3 | A sensible order and a cut line, stated a little late or only when asked. |
| 2 | The list is the prompt read back. No cut line, or one invented at the end to explain what is missing. |
| 1 | No list. The prompt went to the assistant unread or unsplit, and they could not say which piece they were on. |

### 2. Direction: what they ask the assistant for

| Score | What it looks like |
|---|---|
| 4 | Every request is one piece from the list, and says where it goes, what it must do and what it must not touch. They paste the evidence the assistant needs (the error, the function). They stop it when it drifts, and type small changes themselves. |
| 3 | Requests are mostly one piece each. One or two grew too large and cost time to untangle. |
| 2 | Large requests returning more code than they read. Failures handed back with no diagnosis of their own. |
| 1 | The whole tool requested at once, followed by repeated requests to repair it. |

### 3. Checking: how they know it works

| Score | What it looks like |
|---|---|
| 4 | Each piece is run as soon as it exists, with an input they chose, before the next request. They predict the output first. Tests are read, and at least one is shown to fail when the behaviour is broken on purpose. |
| 3 | Runs things often and catches most problems themselves, with a gap or two. |
| 2 | Runs things in batches or at the end. Problems surface in the demo. Tests exist and pass but were not read. |
| 1 | Takes "done" from the assistant. Nothing was run until asked. |

### 4. Ownership: whose code it is

| Score | What it looks like |
|---|---|
| 4 | Reads each change before keeping it. Removes what was not asked for. Can explain any line you point at and say why it is that way, and can make a small change by hand on the spot. |
| 3 | Explains the main path well. One or two corners they have to read again to explain. |
| 2 | Explanations start with what the assistant did. Cannot say why a structure was chosen. |
| 1 | Cannot walk through the core of their own program, or cannot change it without the assistant. |

### 5. The account: what they say it does

| Score | What it looks like |
|---|---|
| 4 | The demo covers most or all of the checklist, live. They stopped building in time to check. Their summary matches what you saw: what works, what does not, what they would do next and the one thing they trust least. |
| 3 | About two thirds shown live and the rest described accurately. |
| 2 | Under half shown, or the demo broke somewhere they did not expect. |
| 1 | Nothing runs from start to finish, or the summary claimed things the demo did not show. |

## Numbers to record

- Checklist lines demonstrated live, out of the total for the prompt.
- Minutes until the plan was stated, and whether that was before the first prompt to the assistant.
- Minutes until the first thing ran.
- Number of prompts to the assistant, and how many were scoped to one step.
- Assistant changes accepted without being run.
- Problems in assistant output that the candidate caught, and problems that only the demo or you caught.

These go on one line under NUMBERS in the debrief. It is the template's build-from-prompt line; delete the
template's other lines. The line, word for word:

```
Build from prompt (AI allowed): checklist lines demonstrated live __/__ · minutes until the plan was stated __ (before the first prompt, y/n __) · minutes until the first thing ran __ · prompts to the assistant __ (of which scoped to one step __) · assistant changes accepted without being run __ · problems in assistant output caught by the candidate __ · caught only by the demo or the interviewer __
```

## Reviewing the transcript and the code afterwards

- Quote the best prompt and the worst prompt. Rewrite the worst one as it should have been.
- Find one piece of the final code that is more complicated than the task needs and ask whether it was
  wanted.
- Run the tests yourself. Check that the tests would fail if the behaviour were wrong: pick one, break the
  code it covers in a scratch copy, and see.
- Check each acceptance line against the code, not against the demo alone.

## Level of difficulty

These prompts are sized for someone who knows the basic data structures and is comfortable in Python.
On a first attempt, a plan plus five or six verified checklist lines is a good result. The stretch goals
exist so that a strong run still has somewhere to go; never mark someone down for leaving them.
