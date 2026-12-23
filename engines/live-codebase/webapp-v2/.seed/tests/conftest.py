import pytest
from pony.orm import db_session

import seed
from app import create_app
from app.models import db


@pytest.fixture(scope="session")
def app():
    # Pony binds a Database once per process, so the app is session-scoped
    # and each test gets fresh tables instead of a fresh database.
    return create_app({"TESTING": True, "DATABASE": ":memory:"})


@pytest.fixture(autouse=True)
def fresh_tables(app):
    db.drop_all_tables(with_all_data=True)
    db.create_tables()
    with db_session:
        seed.populate()
    yield


@pytest.fixture
def client(app):
    return app.test_client()
