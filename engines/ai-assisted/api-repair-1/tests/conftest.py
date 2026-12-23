import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_db
from app.main import create_app


@pytest.fixture
def engine():
    """A fresh in-memory SQLite database for every test."""
    eng = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(eng)
    yield eng
    eng.dispose()


@pytest.fixture
def client(engine):
    TestingSession = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    api = create_app(create_tables=False)
    api.dependency_overrides[get_db] = override_get_db
    with TestClient(api) as c:
        yield c


@pytest.fixture
def query_count(engine):
    """Counts SQL statements sent to the database. Reset with query_count.reset()."""

    class Counter:
        def __init__(self):
            self.n = 0

        def reset(self):
            self.n = 0

    counter = Counter()

    def before_cursor_execute(conn, cursor, statement, parameters, context, executemany):
        counter.n += 1

    event.listen(engine, "before_cursor_execute", before_cursor_execute)
    yield counter
    event.remove(engine, "before_cursor_execute", before_cursor_execute)
