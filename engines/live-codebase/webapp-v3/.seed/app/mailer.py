"""Outbound email client.

This is a stand-in for the real provider SDK. It never touches the network: a
successful send is appended to ``outbox``. Sends can be made to fail so that
callers' error handling can be exercised, either randomly (``failure_rate``,
deterministic for a given ``seed``) or on demand (``fail_next``).
"""

import random


class MailSendError(Exception):
    """Raised when the provider rejects or drops a message."""


class MailClient:
    def __init__(self, failure_rate=0.0, seed=None):
        if not 0.0 <= failure_rate <= 1.0:
            raise ValueError("failure_rate must be between 0 and 1")
        self.failure_rate = failure_rate
        self.outbox = []
        self.attempts = 0
        self._rng = random.Random(seed)
        self._forced_failures = 0

    def fail_next(self, n=1):
        """Make the next ``n`` calls to send() raise, regardless of failure_rate."""
        self._forced_failures += n

    def send(self, to, subject, body):
        self.attempts += 1
        if self._forced_failures > 0:
            self._forced_failures -= 1
            raise MailSendError("provider timeout while sending to %s" % to)
        if self._rng.random() < self.failure_rate:
            raise MailSendError("provider timeout while sending to %s" % to)
        message = {"to": to, "subject": subject, "body": body}
        self.outbox.append(message)
        return message
