from tests.helpers import create_customer


def test_create_customer_returns_the_new_record(client):
    r = client.post("/customers", json={"email": "Ann@Example.com", "name": "Ann Ortiz"})
    assert r.status_code == 201
    body = r.json()
    assert body["id"] >= 1
    assert body["email"] == "ann@example.com"
    assert client.get(f"/customers/{body['id']}").status_code == 200


def test_create_customer_with_existing_email_is_a_conflict(client):
    create_customer(client, email="ann@example.com")
    r = client.post("/customers", json={"email": "ann@example.com", "name": "Ann Again"})
    assert r.status_code == 409
