#!/usr/bin/env python3
"""Make a fresh attempt folder for one build-from-prompt prompt.

    ./run.sh new 1               macOS / Linux
    py -3 new_attempt.py 1       Windows (or: python new_attempt.py 1)

It creates workspace/<prompt-id> (or <prompt-id>-2, -3 and so on when earlier attempts
exist), puts a virtual environment in it and installs pytest (and Flask for the web
service prompt). It never opens or prints the prompt itself: the prompt file stays closed
until the interviewer starts the clock.

Standard library only, so it runs before anything is installed.
"""
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
PROMPTS = HERE / "prompts"
WORKSPACE = HERE / "workspace"
# Extra packages a prompt needs on top of pytest.
EXTRA = {"03-link-shortener": ["flask"]}


def prompt_ids():
    return sorted(p.stem for p in PROMPTS.glob("[0-9][0-9]-*.md"))


def usage(ids):
    lines = ["usage: ./run.sh new <prompt-number>     (Windows: py -3 new_attempt.py <prompt-number>)", ""]
    lines += [f"  {int(i[:2])}  {i}" for i in ids]
    return "\n".join(lines)


def pick(arg, ids):
    """Accept 1, 01 or 01-task-tracker."""
    if arg in ids:
        return arg
    if arg.isdigit():
        for i in ids:
            if int(i[:2]) == int(arg):
                return i
    return None


def main(argv):
    ids = prompt_ids()
    if len(argv) != 1 or argv[0] in ("-h", "--help", "list"):
        print(usage(ids))
        return 0 if argv and argv[0] in ("-h", "--help", "list") else 1
    if sys.version_info < (3, 10):
        print("This round needs Python 3.10 or newer; this is %s." % sys.version.split()[0], file=sys.stderr)
        return 1
    prompt = pick(argv[0], ids)
    if prompt is None:
        print(f"no prompt {argv[0]!r}\n\n{usage(ids)}", file=sys.stderr)
        return 1

    # First attempt gets the plain name; repeats get -2, -3 and so on. Earlier attempts are never touched.
    dest, n = WORKSPACE / prompt, 1
    while dest.exists():
        n += 1
        dest = WORKSPACE / f"{prompt}-{n}"
    dest.mkdir(parents=True)

    venv = dest / ".venv"
    subprocess.run([sys.executable, "-m", "venv", str(venv)], check=True)
    python = venv / ("Scripts/python.exe" if (venv / "Scripts").is_dir() else "bin/python")
    packages = ["pytest"] + EXTRA.get(prompt, [])
    rel = dest.relative_to(HERE).as_posix()
    installed = subprocess.run([str(python), "-m", "pip", "-q", "install", *packages]).returncode == 0
    if not installed:
        print(
            f"\nMade {rel} and its .venv, but installing {' and '.join(packages)} failed "
            "(this step needs an internet connection).\n"
            f"When you are online, run this from that folder:\n"
            f"  {python.relative_to(dest)} -m pip install {' '.join(packages)}",
            file=sys.stderr,
        )
        return 1

    version = "%d.%d.%d" % sys.version_info[:3]
    print(f"ready: {rel}  (Python {version} in .venv, {' and '.join(packages)} installed)")
    print("Next:")
    print(f"  cd {rel}")
    print("  start the assistant session there (claude) and leave it idle")
    print(f"  open prompts/{prompt}.md only when the interviewer starts the clock")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
