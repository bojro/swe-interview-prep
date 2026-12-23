#!/bin/sh
# Usage: ./run.sh new <prompt-number> | ./run.sh list
#
# new   makes a fresh attempt folder under workspace/ for that prompt (01-task-tracker, or
#       01-task-tracker-2 and so on for a repeat), with its own .venv and pytest installed
#       (and Flask for prompt 3). It does not open the prompt.
# list  prints the prompt numbers.
#
# Set PYTHON=/path/to/python to pick the interpreter (default: python3). Needs Python 3.10 or newer.
# On Windows run the same helper directly: py -3 new_attempt.py <prompt-number>
set -e
cd "$(dirname "$0")"

BASE=""
for c in "$PYTHON" python3 python python3.13 python3.12 python3.11 python3.10; do
  [ -n "$c" ] || continue
  command -v "$c" >/dev/null 2>&1 || continue
  if "$c" -c 'import sys; sys.exit(0 if sys.version_info[:2] >= (3, 10) else 1)' 2>/dev/null; then
    BASE=$c; break
  fi
done
if [ -z "$BASE" ]; then
  echo "This round needs Python 3.10 or newer." >&2
  echo "Install one and re-run with PYTHON=/path/to/that/python ./run.sh ..." >&2
  exit 1
fi

case "$1" in
  new) shift; exec "$BASE" new_attempt.py "$@" ;;
  list) exec "$BASE" new_attempt.py list ;;
  *) echo "usage: ./run.sh new <prompt-number> | ./run.sh list"; exit 1 ;;
esac
