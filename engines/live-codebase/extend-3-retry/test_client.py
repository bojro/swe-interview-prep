import time
import pytest
import transport
from client import fetch
from errors import HttpError


def setup_function():
    transport.reset()


def test_ok_passes_through():
    assert fetch("/ok")["status"] == 200


def test_flaky_eventually_succeeds():
    """/flaky fails twice then succeeds. fetch should ride that out."""
    assert fetch("/flaky")["status"] == 200


def test_client_errors_are_not_retried():
    """A 404 will never succeed. Retrying it wastes time and hammers the server."""
    t0 = time.time()
    with pytest.raises(HttpError):
        fetch("/notfound")
    assert time.time() - t0 < 0.2, "should fail fast on 4xx, not sleep between retries"
