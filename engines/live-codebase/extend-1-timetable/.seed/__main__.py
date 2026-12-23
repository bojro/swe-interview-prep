import os
import sys

from headway import summarise_all
from report import render
from timetable import load

DEFAULT_SHEET = os.path.join(os.path.dirname(os.path.abspath(__file__)), "timetable.csv")


def main(argv):
    args = list(argv)
    max_gap = 30
    if "--max-gap" in args:
        i = args.index("--max-gap")
        max_gap = int(args[i + 1])
        del args[i:i + 2]
    path = args[0] if args else DEFAULT_SHEET
    print(render(summarise_all(load(path)), max_gap=max_gap))


if __name__ == "__main__":
    main(sys.argv[1:])
