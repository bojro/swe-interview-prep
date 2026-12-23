# Primer sandbox

A deliberately tiny project for learning the tools, used by `guides/tools-primer.md`.
It is not a drill and has no sealed key.

- `shelf.py`: the data layer, one class.
- `app.py`: four web routes in front of it (Flask).
- `tests/`: ten tests. Two of them fail, both for the same reason. Finding that reason
  is the last exercise of the primer.

To put it back the way it started after you fix the bug, undo your edit to `shelf.py`
(`git checkout guides/primer-sandbox/shelf.py` from the kit root, if the kit is a git
repository).
