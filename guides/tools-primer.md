# Tools primer

About an hour, hands on. Do this before your first repo drill. Algorithm practice
teaches none of it, and every repo drill assumes all of it.

You type every command yourself. If you are doing this with Claude ("run the tools
primer"), Claude explains what each one did and checks you can do it again without help.

Everything happens in `guides/primer-sandbox/`, a project with one class, four web
routes and ten tests. Two of the tests fail. By the end you will have found out why and
fixed it, which is the same loop every repo drill asks for.

The commands below are for macOS and Linux. Where Windows differs, the Windows form
follows in brackets.

## 1. The terminal (10 minutes)

A terminal is a window where you run programs by typing their names. It is always "in"
one folder, called the working directory.

```
pwd                          show which folder you are in   [Windows: cd]
ls                           list what is in it             [Windows: dir]
cd guides/primer-sandbox     move into a folder
cd ..                        move up one folder
```

Try it: from the kit root, get into `guides/primer-sandbox`, list the files, and get
back to the kit root without closing the terminal.

Three habits worth having from day one:

- The Tab key completes file and folder names. Use it instead of typing them out.
- The up arrow brings back your last command.
- Ctrl+C stops whatever is running. You will use it to stop a web server.

## 2. A virtual environment (10 minutes)

Each Python project needs its own libraries, at its own versions. A virtual environment
is a private folder of libraries for one project, so projects do not collide.

From inside `guides/primer-sandbox`:

```
python3 -m venv .venv                 make the environment   [Windows: python -m venv .venv]
source .venv/bin/activate             step into it           [Windows: .venv\Scripts\activate]
pip install -r requirements.txt       install what this project lists
```

After `activate`, your prompt shows `(.venv)`. That is how you know which project's
libraries you are using. `deactivate` steps out.

Two things that can go wrong on Windows:

- **PowerShell refuses to run the activate script** and prints "running scripts is disabled
  on this system". That is a PowerShell safety setting, not a problem with Python. Allow
  scripts for this one window, then activate again:

  ```
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
  .venv\Scripts\activate
  ```

  The setting lasts until you close the window and changes nothing else on the computer. Or
  skip activation altogether and call the environment's Python by its path: wherever this
  primer says `python` or `pip`, type `.venv\Scripts\python` or `.venv\Scripts\python -m pip`,
  for example `.venv\Scripts\python -m pytest -q`. The drills' own commands are written that
  way, so they never need activation.
- **`python` is not found.** Try `py -3 -m venv .venv`. `py` is the launcher that the installer
  from python.org adds. The other way round also happens: Python installed from the Microsoft
  Store has `python` and no `py`, so where a drill's instructions say `py -3`, type `python`.

Check yourself: what is in `requirements.txt`, and what would happen if you ran the
tests without activating first?

## 3. pytest (15 minutes)

A test is a small function that runs some code and checks the result. pytest finds every
function whose name starts with `test_` and runs it.

```
python -m pytest                      run every test
python -m pytest -q                   same, quieter output
python -m pytest tests/test_shelf.py  one file
python -m pytest -k give_back         only tests with "give_back" in the name
python -m pytest -x                   stop at the first failure
```

Run them all. You should see `2 failed, 8 passed`.

Now read one failure from the bottom up. pytest prints:

- the name of the failing test
- the line with the `assert` that was false
- the two values that were compared (`assert 0 == 1` means the code returned 0 and the
  test wanted 1)

A failing test is a precise statement of a bug: "after these steps, this should be true,
and it is not". In a repo drill, the failing tests are your to-do list.

Check yourself: without opening `shelf.py`, say in one sentence what behavior is broken.

## 4. Reading a small web app (15 minutes)

A web app is a program that waits for requests and sends back responses. To find your
way around one you only need three questions:

1. **Where does a request come in?** Open `app.py`. Each `@app.get(...)` or
   `@app.post(...)` line is a route: an address plus the function that handles it.
2. **What does that function touch?** Follow the calls. Here every route calls a method
   on `shelf`, which is defined in `shelf.py`. That is the data layer.
3. **Which test covers it?** Search the `tests` folder for the route or the method name.

Start the app and try it:

```
flask --app app run
```

Open http://127.0.0.1:5000/books in a browser. You should see two books. Stop the server
with Ctrl+C.

Check yourself: a user reports "I returned a book and it still shows as unavailable".
Which route handles a return? Which method does it call? Which two tests are about it?

You just traced a bug report to a function without reading the whole project. That is
the skill.

## 5. Fix it, and prove it (5 minutes)

Open `shelf.py`, find the method from the last step, and fix it. It is a one-line fix.
Then:

```
python -m pytest -q
```

`10 passed` is the only acceptable result. A fix that makes the failing tests pass and
breaks another one is not a fix.

## 6. git, read-only (5 minutes)

git records every change to a project. For the drills you need three commands, none of
which change anything:

```
git status        which files you have changed
git diff          exactly what you changed, line by line
git log --oneline the history of saved changes
```

Run `git diff` now, from the kit root. You should see your one-line fix and nothing
else. Reading your own diff before you say "done" is the habit interviewers look for: it
catches stray prints, half-finished edits and files you did not mean to touch.

(If git says this is not a repository, the kit was copied without its history. Run
`git init` and `git add -A` at the kit root once, and `git diff` will work from then on.)

## You are done when

You can do all of this without looking anything up:

- make and activate a virtual environment and install requirements
- run one test by name and say what its failure means
- find the route, the method and the test for a described behavior
- show your own change with `git diff`

Then undo your fix so the sandbox is ready for a second pass later
(`git checkout guides/primer-sandbox/shelf.py`), and check the primer off on the Codebase
rounds page.
