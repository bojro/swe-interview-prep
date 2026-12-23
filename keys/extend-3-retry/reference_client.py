"""REFERENCE SOLUTION -- interviewer eyes only. Not the candidate's file."""
import transport
from retry import Policy

# Retry server errors only. 4xx will never succeed, so fail fast on them.
POLICY = (
    Policy.exponential(start=0.01)
    .attempts(4)
    .retry_if(lambda err: getattr(err, "status", 0) >= 500)
)


def fetch(path):
    """Fetch a path, riding out transient server errors."""
    return POLICY.run(lambda: transport.get(path))


def fetch_all(paths):
    return {p: fetch(p) for p in paths}
