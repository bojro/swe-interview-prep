import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

from app.db import Base, get_db
from app.main import create_app


@pytest.fixture
def engine(tmp_path):
    """A fresh file-backed SQLite database for every test."""
    engine = create_engine(
        f"sqlite:///{tmp_path / 'test.db'}", connect_args={"check_same_thread": False}
    )
    Base.metadata.create_all(engine)
    yield engine
    engine.dispose()


@pytest.fixture
def client(engine):
    TestingSession = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app = create_app()
    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


@pytest.fixture
def query_counter(engine):
    """Counts SQL statements sent to the database. Use .reset() right before the call under test."""

    class Counter:
        def __init__(self):
            self.count = 0

        def reset(self):
            self.count = 0

    counter = Counter()

    def on_execute(conn, cursor, statement, parameters, context, executemany):
        counter.count += 1

    event.listen(engine, "before_cursor_execute", on_execute)
    yield counter
    event.remove(engine, "before_cursor_execute", on_execute)


@pytest.fixture
def warehouse(client):
    res = client.post("/warehouses", json={"code": "BOS", "name": "Boston"})
    return res.json()


@pytest.fixture
def stock(client, warehouse):
    """Create a product and put it on the shelf. Returns a function so tests can call it repeatedly."""

    def _stock(sku="WIDGET-1", on_hand=10, reorder_threshold=3):
        client.post(
            "/products",
            json={"sku": sku, "name": f"Product {sku}", "reorder_threshold": reorder_threshold},
        )
        client.put(f"/warehouses/{warehouse['id']}/stock/{sku}", json={"on_hand": on_hand})
        return sku

    return _stock


@pytest.fixture
def packed_shipment(client, warehouse, stock):
    """A shipment that has been packed and is waiting for the carrier."""
    sku = stock(on_hand=10)
    res = client.post(
        "/shipments",
        json={
            "warehouse_id": warehouse["id"],
            "carrier": "ups",
            "items": [{"sku": sku, "quantity": 2}],
        },
    )
    shipment = res.json()
    client.post(f"/shipments/{shipment['id']}/status", json={"status": "packed"})
    return client.get(f"/shipments/{shipment['id']}").json()


def level_for(client, warehouse_id, sku):
    rows = client.get(f"/warehouses/{warehouse_id}/stock").json()
    return next(row for row in rows if row["sku"] == sku)
