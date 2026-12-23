"""A fake flaky network. Deterministic per URL so tests are stable."""
from errors import HttpError

_STATE = {}

SCRIPTS = {
    "/flaky":     [500, 500, 200],   # succeeds on the third try
    "/notfound":  [404],             # will never succeed
    "/forbidden": [403],
    "/slow":      [503, 503, 503, 503, 200],
    "/ok":        [200],
}


def reset():
    _STATE.clear()


def get(path):
    i = _STATE.get(path, 0)
    script = SCRIPTS.get(path, [200])
    status = script[min(i, len(script) - 1)]
    _STATE[path] = i + 1
    if status >= 400:
        raise HttpError(status)
    return {"path": path, "status": status, "attempt": i + 1}
