# Prompt 1: Task tracker (command line)

## The prompt

Build a small command-line task tracker. A person should be able to add tasks, list them, mark them done
and delete them, and the tasks should still be there the next time the program runs. Tasks can have an
optional due date and an optional tag, and the list can be filtered. Keep it simple enough to explain every
line.

## Ground rules

- Python 3, standard library only. Store the data in one JSON file next to the program.
- One entry point, run as `python3 tasks.py <command> ...` (or `python tasks.py` on Windows).
- You choose the exact command names and output layout. Say what you chose in your plan.

## Acceptance checklist (you demo each line at the end)

1. `add` creates a task with a title and prints the id it was given. Ids are never reused, even after a
   delete.
2. `add` accepts an optional due date (`YYYY-MM-DD`) and an optional tag.
3. `list` shows open tasks, one per line, with id, title, due date and tag. A task that is past its due date
   is marked as overdue.
4. `done <id>` marks a task done. Done tasks no longer appear in the default list, and there is a way to
   list them.
5. `delete <id>` removes a task.
6. `list` can filter by tag, and can show only tasks due within the next N days.
7. Tasks survive between runs. Deleting the JSON file gives an empty tracker, not a crash.
8. Bad input gets a short, clear message and a non-zero exit code, never a traceback: an unknown id, a
   missing title, a date that is not a real date.
9. At least four automated tests that you can run in front of the interviewer, covering add, done, the
   overdue rule and one bad-input case.

## Stretch goals (only if the checklist is done and verified)

- `edit <id>` to change title, due date or tag.
- Sort the list by due date, with undated tasks last.
- A `stats` command: open, done, overdue, and count per tag.
- Undo for the most recent change.

## Things to decide (and say out loud)

What "today" means in a test. What happens when two tasks have the same title. Whether a done task can be
reopened. What the file looks like on disk.
