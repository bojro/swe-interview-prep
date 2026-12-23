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
      BASE=""
      for c in "$PYTHON" python3 python python3.13 python3.12 python3.11; do
        [ -n "$c" ] || continue
        command -v "$c" >/dev/null 2>&1 || continue
        if "$c" -c 'import sys; sys.exit(0 if sys.version_info[:2] >= (3, 11) else 1)' 2>/dev/null; then
          BASE=$c; break
        fi
      done
      if [ -z "$BASE" ]; then
        echo "This app needs Python 3.11 or newer." >&2
        echo "Install one and re-run with PYTHON=/path/to/that/python ./run.sh ..." >&2
        exit 1
      fi
      "$BASE" -m venv .venv
      if [ -x .venv/Scripts/python.exe ]; then PY=.venv/Scripts/python.exe; fi
    fi
    "$PY" -m pip -q install -r requirements.txt
    touch .venv/.deps-installed
  fi
  case "$1" in
    setup) echo "ready: $("$PY" --version) in .venv" ;;
    test) shift; exec "$PY" -m pytest -q "$@" ;;
    serve) [ -f app.db ] || "$PY" seed.py; exec "$PY" -m flask --app app run --debug --port 5050 ;;
    rebuild-db|seed)
      "$PY" seed.py
      echo "app.db rebuilt from seed.py. A running server sees the new tables on its next request." ;;
    reset)
      [ -d .seed/app ] || { echo "the .seed folder is missing, so there is nothing to reset from" >&2; exit 1; }
      rm -rf app tests .pytest_cache
      cp -R .seed/. .
      chmod +x run.sh
      "$PY" seed.py
      echo "reset to the original state" ;;
    *) echo "usage: ./run.sh setup | ./run.sh test [pytest args] | ./run.sh serve | ./run.sh rebuild-db | ./run.sh reset"; exit 1 ;;
  esac
}

{ main "$@"; exit $?; }
