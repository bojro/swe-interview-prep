# Build from a prompt (AI allowed, 75 minutes)

You get one paragraph describing a small tool. In 75 minutes you plan it, build it with an AI coding
assistant, check that it works, and demo it to an interviewer. This imitates a round some companies now
run in place of a second algorithm interview.

What the interviewer watches, in the order the hour shows it:

1. **Scope.** Before your first request you have a short list of pieces in build order, a way to tell each
   one works, and a line below which things get cut.
2. **Direction.** Each request to the assistant is one piece: where it goes, what it must do, what it must
   leave alone.
3. **Checking.** You run each piece yourself as soon as it exists. Nothing counts as done until you have
   seen it work.
4. **Ownership.** You read what you keep, delete what you did not ask for, and can explain or change any
   line.
5. **The account.** At the end you say what works, what does not and what you trust least, and the demo
   agrees with you.

## The prompts

| File | Tool | Kind |
|---|---|---|
| `prompts/01-task-tracker.md` | Task tracker | command line, JSON file |
| `prompts/02-expense-splitter.md` | Expense splitter | command line, a small algorithm at the core |
| `prompts/03-link-shortener.md` | Link shortener | tiny web service (Flask) |
| `prompts/04-log-report.md` | Log report | command line, file parsing and counting |
| `prompts/05-flashcard-quiz.md` | Flashcard quiz | interactive command line, saved progress |

Do them in any order. 1 and 4 are the gentlest starts. 3 is the one to do if you have never built a web
service. Do not read a prompt until the clock starts for it.

Each prompt has an acceptance checklist. That list is what you demo at the end, line by line.

## Who is in the room

- **The interviewer** is your own Claude Code session, opened at the kit root. Tell it "run a build from
  prompt round, prompt N". It plays the interviewer, keeps the script, asks follow-up questions and writes
  the debrief. It does not write code for you during the round.
- **The AI assistant** is a second, fresh Claude Code session that you open inside your work folder for this
  attempt (see below). This is the "AI allowed" part. It knows nothing about the interview. All coding
  prompts go there.
- **You** talk to the interviewer while you prompt the assistant, the same way you would with a person
  watching your screen. The interviewer cannot see your screen, so say what you are doing.

## How to run a session

1. Make a work folder for the attempt. One command does it, run from this folder
   (`engines/ai-assisted/build-from-prompt`), with the number of the prompt:

   ```
   ./run.sh new 1               # Windows: py -3 new_attempt.py 1   (or: python new_attempt.py 1)
   ```

   It creates `workspace/01-task-tracker` (or `01-task-tracker-2`, `-3` and so on for a repeat, so an
   earlier attempt is never overwritten), puts a `.venv` in it and installs `pytest`, plus `flask` for
   prompt 3. It needs an internet connection for the install. It does not open the prompt. `./run.sh list`
   prints the prompt numbers. Then open a terminal in the new folder; the command prints its path.

   Call the environment's Python directly (`.venv/bin/python`, or `.venv\Scripts\python` on Windows), or
   activate it if you like (`source .venv/bin/activate`, or `.venv\Scripts\Activate.ps1` in PowerShell).
   Git ignores everything you make under `workspace/`, so your attempts never show up in `git status`.
2. In that folder, start the assistant session (`claude`). Leave it idle.
3. In your coach session at the kit root, ask for the round. Start a 75-minute timer when the interviewer
   tells you to open the prompt file.
4. Work through the time plan below.
5. At the end the interviewer asks follow-up questions, then asks you to export the assistant session
   (`/export`) so it can review your prompts, and writes the debrief.

To redo a prompt from scratch, run `./run.sh new` with the same number again: it makes a new folder next to
the old one. Delete an old attempt folder by hand when you no longer want it. Nothing else needs resetting.

## How to split the 75 minutes

| Minutes | What | What it looks like |
|---|---|---|
| 0 to 8 | **Plan** | Read the prompt. Ask the interviewer your questions. Write 4 to 6 steps in a `PLAN.md` or a comment, each one small enough to check on its own. Say the plan out loud. Decide what you will cut if time runs short. |
| 8 to 55 | **Build, one step at a time** | For each step: one specific request to the assistant, read the whole change before you accept it, run it, fix or trim it, move on. Never stack three unchecked AI edits. Commit or copy a working version aside when a step passes. |
| 55 to 67 | **Verify** | Run the tests. Walk the acceptance checklist yourself and tick what really works. Fix one thing at most. Remove dead code and anything you cannot explain. |
| 67 to 75 | **Demo** | Show each checklist line working. Then say: what works, what is missing, what you would do next, and one risk in the code. |

## Habits that score well

- A request to the assistant names the file, the behaviour and the limits: "In `tasks.py`, add a `done <id>`
  command that sets `done` to true and saves. Do not change the other commands."
- Read the diff out loud before accepting. Name one thing you would change, and change it.
- Run after every step: one command, one `curl`, or one test.
- When the assistant is wrong, say so and say why. That moment is the point of the round.
- If you do not understand a line, ask the assistant to explain it, or delete it. Never keep it on trust.
- Tests are part of the work, not an extra. Ask for them early and read them as carefully as the code.

## Habits that sink the round

- Pasting the whole prompt and asking for the finished program.
- Accepting changes without reading them.
- A demo of something you have not run since the last edit.
- Not being able to say why a piece of the code is there.
