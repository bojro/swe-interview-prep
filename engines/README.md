# engines/

The practice drills. Each one imitates a kind of technical interview round. They are grouped by what the
AI is allowed to do, because that is what changes how you should work.

Machine-readable index: `manifest.json` (same information as the table below, plus commands).
Answer keys, hand-over documents and interviewer scripts are in the sealed `keys/` folder next to this
one. Do not open a key before the attempt it belongs to.

## Every drill

| Order | Drill | Folder | What it trains | AI policy | Min | Needs interviewer |
|---|---|---|---|---|---|---|
| 1 | Timed four-level assessment | `ica/` | Designing a class that survives four rounds of new requirements, under a 90-minute clock. Eight problems | off | 90 | no |
| 2 | Bug-fix repository | `ai-assisted/bugfix-repo/` | Reading failing tests, tracing a request to the wrong line, fixing with the smallest change, with an assistant that will not write the fix | guarded | 60 | no (coach acts as the assistant) |
| 3 | Extend 1: timetable report | `live-codebase/extend-1-timetable/` | Forming and checking a hypothesis in unfamiliar code | off | 45 | yes |
| 4 | Extend 3: retry policy | `live-codebase/extend-3-retry/` | Learning an API from its docs and using it instead of writing your own | off | 45 | yes |
| 5 | Extend 2: price cache | `live-codebase/extend-2-cache/` | Reasoning about state over time, and choosing between extending a design and replacing it | off | 45 | yes |
| 6 | Web app v1 | `live-codebase/webapp-v1/` | Exploring a working web app and adding features by hand (Flask-SQLAlchemy) | off | 60 | yes |
| 7 | Build from a prompt | `ai-assisted/build-from-prompt/` | Planning, building step by step with an assistant, verifying, and demoing a small tool. Five prompts | open | 75 | yes |
| 8 | API repair 1 | `ai-assisted/api-repair-1/` | Driving an AI agent through a broken API while explaining every change | agent | 60 | yes |
| 9 | Web app v2 | `live-codebase/webapp-v2/` | Same as v1 with an unfamiliar ORM (Pony) | off | 60 | yes |
| 10 | API repair 2 | `ai-assisted/api-repair-2/` | Same as 1, new domain, full-dress | agent | 60 | yes |
| 11 | Web app v3 | `live-codebase/webapp-v3/` | Same as v1 with a third ORM (peewee), full-dress | off | 60 | yes |

The optional design track (class design and system design rounds) has no code to run; its
interviewer notes are in `keys/system-design/` and it is described in `guides/system-design.md`.

The order is a suggestion for someone who has not worked on web apps or databases before; the kit's material is in
Python. Start with the formats that need the least new material, and meet databases and web apps only after
the primers.

AI policy, in one line each:

- **off**: no AI on the task. Docs and search are fine. The coach session is an interviewer only.
- **guarded**: an assistant that explains and helps you locate things but refuses to write the fix.
- **agent**: a full coding agent in a second session, used while an interviewer watches how you direct it.
- **open**: any use of the assistant; you are graded on planning, review and what you can explain.

## What you need installed

- Python on your PATH. Python 3.12 or 3.13 runs every drill, so install one of those if you are choosing.
  Exact ranges: the API-repair rounds and `webapp-v1` need 3.11 or newer; `webapp-v3` needs 3.10 or newer;
  `webapp-v2` needs 3.10 to 3.14, because the Pony ORM does not support newer versions yet; `bugfix-repo` and
  the extend drills run on 3.9 or newer.
- Node.js 20.9 or newer and npm, for `ica/` only.
- Claude Code, for the interviewer and for the AI-assisted rounds.
- Internet access the first time each drill is set up (it installs its own packages into its own `.venv`,
  or `node_modules` for `ica/`).
- Internet access for every `ica/` sitting, not only the first. The code editor on the run page is
  downloaded from a public CDN (`cdn.jsdelivr.net`) each time the page opens; with no connection the
  editor cannot load. Nothing about you is sent: it is a plain download of the editor's
  files, your code runs on this computer and your runs are saved in your home folder. The other drills
  need no connection once they are set up. Details in `ica/KIT-NOTES.md`.

## Running a drill

Each Python drill has a `run.sh` wrapper with `test`, `reset`, and `serve` or `demo`. The first call
creates a `.venv` inside the drill and installs its requirements. On Windows, use the plain commands under
"Running by hand" in the drill's README (or run `run.sh` from Git Bash).

`build-from-prompt` starts from an empty folder, so its wrapper has one command instead:
`./run.sh new <prompt-number>` (Windows: `py -3 new_attempt.py <prompt-number>`) makes the attempt folder
under `workspace/` with its own `.venv`. Git ignores those attempt folders.

`reset` puts a drill back to its original state from its `.seed/` folder. It discards your edits. Leave the
`.seed/` folders alone; they are what makes a second attempt possible.

Group guides: `ai-assisted/README.md`, `live-codebase/README.md`, `ica/KIT-NOTES.md`.

## Ports

| Drill | Address |
|---|---|
| `ica` | http://localhost:3000, or the next free port (`npm start` prints it) |
| `bugfix-repo`, `api-repair-1` | http://127.0.0.1:8000 |
| `api-repair-2` | http://127.0.0.1:8003 |
| `webapp-v1` | http://127.0.0.1:5050 |
| `webapp-v2`, `webapp-v3` | http://127.0.0.1:5001 |

Run one drill's server at a time and these never collide.
