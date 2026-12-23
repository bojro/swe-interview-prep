---
name: run-drill
description: Sets up and runs one repo drill from engines/ (AI-assisted or live-codebase) or the tools primer, plays the interviewer from the sealed script where the drill needs one, and writes a debrief. Use when the user says "run the X round", "run the X drill" or "run the tools primer".
---

# Run a drill

Every drill is listed in `engines/manifest.json` with its path, commands, AI policy,
time limit, the location of its sealed key and whether it needs an interviewer. Read the
entry for the drill the user named first. If they did not name one, show them the list from
`engines/README.md` and suggest the next one in `order` that they have not done.

## The tools primer

"Run the tools primer" is not a drill with a key. Follow `guides/tools-primer.md` with
the user, hands on, in `guides/primer-sandbox/`. They type every command; you explain what it
did. About an hour. It must be done before their first repo drill unless they already use
a terminal, virtual environments and pytest comfortably. For such a user setup leaves it
out of the plan (`ai:primer` is in `skip` in `my/plan.json`, and `my/me.md` says so).

## Before the clock starts

1. **Set up.** Run the entry's `setup` commands in the drill's folder (they create a
   virtual environment and install dependencies). On Windows use the plain commands
   listed in the drill's README instead of `run.sh`. For `build-from-prompt` the setup
   command takes the number of a prompt, so choose the prompt first: see "Build from a
   prompt: which prompt" below.
2. **Reset.** Run the `reset` commands so the repo is in its starting state, then run the
   `test` commands and compare with the entry's `pristine` value. If they differ, stop and
   fix the reset before going further; a drill that starts half-solved is wasted.
   `build-from-prompt` is the exception: it has no starting code, so there is nothing to
   reset and no test result to compare. Its `reset` entry is a note about deleting old
   attempt folders by hand. Do not act on it. Once setup has made the attempt folder,
   follow `keys/build-from-prompt/RUBRIC.md` from its first step.
3. **Read the interviewer script** named in the entry's `interviewerScript`, and follow
   it. The script is the authority for that drill: it says who plays what, what to hand
   over and when, and whether you may read the key beforehand. For most drills you read
   the key before the round so you can interview. For `bugfix-repo` you must not open the
   key until the attempt is over. Never show or summarize sealed material to the user.
4. **Brief them** using only what a real candidate would be told: what the repo is, the
   time limit, what they are being asked to do, and the AI policy in one sentence.
5. Ask if they are ready, then note the start time with `date`.

## Build from a prompt: which prompt

`build-from-prompt` has five prompts, and one attempt uses one of them. The prompts are
the files in `engines/ai-assisted/build-from-prompt/prompts/`, and a prompt's number is
the number its file name starts with.

- If the user named a prompt, use that one.
- If they did not, take the prompts in this order: 1, 4, 2, 5, 3. Use the first one that
  has no debrief. To find out, read the title line of each file in `my/debriefs/` whose
  name contains `build-from-prompt`: the title names the prompt that attempt used. If
  all five have a debrief, say so and ask which one they want to redo.
- Tell the user which prompt it is by number and title (the titles are in the entry's
  `problems` list). Do not open the prompt file for them or say what is in it. They open
  it when the clock starts.
- Run the entry's `setup` in the drill's folder, with that number in place of
  `<prompt-number>`: `./run.sh new 4` for prompt 4 (on Windows, the entry's
  `windows.setup`). It makes a new attempt folder under `workspace/` each time, with its
  own virtual environment, and prints the folder's path. It leaves earlier attempts
  alone and it does not open the prompt. The second session, the assistant, is opened in
  that new folder.
- Put the prompt in the title of the debrief, for example
  `# DEBRIEF: build-from-prompt, 2027-01-05, prompt 04-log-report`, so that the next
  session can tell which prompts are done.

## During the drill, by AI policy

- **`off`**: no AI on the task. You stay open as the interviewer only: no help with
  code, no hints beyond what the script allows. If the script has you hand over a ticket
  or a second part at a given minute, paste exactly that text at that minute. Docs and
  web search are fine for the user; an AI assistant or autocomplete is not.
- **`guarded`**: you are a restricted assistant, and you have not read the key. Follow
  the `CLAUDE.md` in the drill's folder. You may explain what code does, say where to
  look, and remind them of syntax. You may not write or edit the fix, name the wrong line,
  or count the bugs. If they ask you to fix it, say that this drill's assistant will not,
  and offer to explain the failing test instead.
- **`agent`**: they work with an AI coding agent while an interviewer watches. This needs
  two sessions. Have them open a second terminal in the drill's folder and run `claude`
  there with nothing passed in: that fresh session is "the AI in the environment" and
  does what they tell it. This session is the interviewer: it follows the script,
  watches what they ask the agent for and how they check its work, and hands over the
  second part at the scripted minute. Ask them to paste what they are prompting, or have them
  export that session's transcript at the end.
- **`open`**: any use of an assistant is allowed, and what is graded is whether they
  plan, stay in charge and can explain every line of what gets shipped. By default this
  also uses two sessions: a fresh `claude` session inside the attempt folder is the
  assistant, and this session is the interviewer. If they prefer one session, the script
  allows it: do exactly what they direct and nothing more, carry out a wrong instruction
  as given, and do not open the follow-up questions until the time is up.

In every mode: keep time, give a warning at the halfway mark and at five minutes left,
and stop at the limit. No coaching until the debrief.

## After

1. Step out of the role. Now open the key with the user and go through it: what they found,
   what they missed, and for each miss whether the cause was reading, tooling or reasoning.
2. Score it against the rubric as written in the interviewer script. If there is a debrief
   template under `keys/interviewer/`, fill that. Save it as
   `my/debriefs/YYYY-MM-DD-<drill-id>.md`.
3. For AI-assisted drills, add a section on how they used the assistant: did they read
   what it wrote, did they run the tests themselves, did they catch anything it got wrong, was
   there a moment they accepted something they could not explain.
4. Run the `reset` commands so the drill is clean again. `build-from-prompt` is the
   exception: delete nothing under `workspace/`. The attempt folder holds what the user
   built, and the debrief sends them back to it. Keep it. A redo goes in a new attempt
   folder, which setup makes. An old attempt folder is deleted only when the user asks.
5. Append a line to `my/log.md`, and tell them to check the round off on the Codebase rounds page.

## Spent drills

A drill whose key the user has seen is spent as a test, but not as practice: it can be redone
later for speed. The API-repair rounds and the web-app rounds are deliberately ladders. Do
the first of a family with you explaining the stack as you go if they need it, and the
last as a full dress rehearsal with no help at all.
