#!/bin/sh
# Usage: ./run.sh setup | ./run.sh test [label] | ./run.sh serve | ./run.sh reset
# Set PYTHON=/path/to/python to pick the interpreter used to create .venv (default: python3).
set -e
cd "$(dirname "$0")"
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
  test) shift; exec "$PY" manage.py test "$@" -v 2 ;;
  serve) "$PY" manage.py migrate --run-syncdb >/dev/null && exec "$PY" manage.py runserver ;;
  reset) rm -rf hub parcelhub db.sqlite3; cp -R .seed/. .; echo "reset to seeded state" ;;
  *) echo "usage: ./run.sh setup | ./run.sh test [label] | ./run.sh serve | ./run.sh reset"; exit 1 ;;
esac
