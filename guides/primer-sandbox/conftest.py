# Lets the tests import shelf.py and app.py from this folder.
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
