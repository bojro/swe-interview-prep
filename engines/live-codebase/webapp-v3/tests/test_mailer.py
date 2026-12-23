import pytest

from app.mailer import MailClient, MailSendError


def test_successful_send_lands_in_outbox():
    client = MailClient()
    client.send("maya@example.com", "Hello", "See you there.")
    assert client.outbox == [
        {"to": "maya@example.com", "subject": "Hello", "body": "See you there."}
    ]
    assert client.attempts == 1


def test_fail_next_forces_the_next_sends_to_raise():
    client = MailClient()
    client.fail_next(2)
    with pytest.raises(MailSendError):
        client.send("a@example.com", "s", "b")
    with pytest.raises(MailSendError):
        client.send("a@example.com", "s", "b")
    client.send("a@example.com", "s", "b")
    assert len(client.outbox) == 1
    assert client.attempts == 3


def test_failure_rate_is_deterministic_for_a_seed():
    def outcomes(seed):
        client = MailClient(failure_rate=0.5, seed=seed)
        result = []
        for _ in range(10):
            try:
                client.send("a@example.com", "s", "b")
                result.append("ok")
            except MailSendError:
                result.append("fail")
        return result

    assert outcomes(3) == outcomes(3)
    assert "fail" in outcomes(3) and "ok" in outcomes(3)


def test_app_builds_its_mailer_from_config():
    from app import create_app

    app = create_app({"DATABASE": ":memory:", "MAIL_FAILURE_RATE": 1.0})
    with pytest.raises(MailSendError):
        app.mailer.send("a@example.com", "s", "b")
