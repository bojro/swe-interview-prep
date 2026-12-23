"""The client. This is the file you will be changing."""
import transport


def fetch(path):
    """Fetch a path. Currently has no retry behaviour at all."""
    return transport.get(path)


def fetch_all(paths):
    return {p: fetch(p) for p in paths}
