#!/bin/sh
# Usage: ./run.sh setup | ./run.sh test [pytest args] | ./run.sh serve | ./run.sh rebuild-db | ./run.sh reset
# Set PYTHON=/path/to/python to pick the interpreter used to create .venv (default: python3).
set -e
cd "$(dirname "$0")"

# The whole script is inside main() so that the shell has read all of it before running
# any of it: reset puts the original run.sh back, and a shell must not be half way
# through reading a file while that file is replaced.
main() {
  if [ -x .venv/Scripts/python.exe ]; then PY=.venv/Scripts/python.exe; else PY=.venv/bin/python; fi
  if [ ! -f .venv/.deps-installed ]; then
    if [ ! -x "$PY" ]; then
      BASE=${PYTHON:-python3}
      command -v "$BASE" >/dev/null 2>&1 || BASE=python
      "$BASE" -m venv .venv
      if [ -x .venv/Scripts/python.exe ]; then PY=.venv/Scripts/python.exe; fi
    fi
    "$PY" -m pip -q install -r requirements.txt
    touch .venv/.deps-installed
  fi
  case "$1" in
    setup) echo "ready: $("$PY" --version) in .venv" ;;
    test) shift; exec "$PY" -m pytest -q "$@" ;;
    serve) [ -f app.db ] || "$PY" seed.py; exec "$PY" -m flask --app app run --debug --port 5001 ;;
    rebuild-db|seed) rm -f app.db; "$PY" seed.py; echo "app.db rebuilt from seed.py. If the server is running, stop it and start it again." ;;
    reset)
      [ -d .seed/app ] || { echo "the .seed folder is missing, so there is nothing to reset from" >&2; exit 1; }
      rm -rf app tests app.db .pytest_cache
      cp -R .seed/. .
      chmod +x run.sh
      "$PY" seed.py
      echo "reset to seeded state" ;;
    *) echo "usage: ./run.sh setup | ./run.sh test [pytest args] | ./run.sh serve | ./run.sh rebuild-db | ./run.sh reset"; exit 1 ;;
  esac
}

{ main "$@"; exit $?; }
