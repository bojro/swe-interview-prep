from app.models import Attendee
from conftest import buy


def test_list_events_includes_venue_and_counts(client, event):
    buy(event, "Maya Chen", "maya@example.com")
    data = client.get("/api/events").get_json()
    assert len(data) == 1
    assert data[0]["title"] == "Spring Recital"
    assert data[0]["venue"]["name"] == "Town Hall"
    assert data[0]["sold"] == 1
    assert data[0]["remaining"] == 4


def test_list_events_upcoming_filter_hides_past(client, event, past_event):
    titles = [e["title"] for e in client.get("/api/events?upcoming=1").get_json()]
    assert titles == ["Spring Recital"]


def test_cancelled_tickets_do_not_count_as_sold(client, event):
    buy(event, "Maya Chen", "maya@example.com")
    buy(event, "Luis Ortega", "luis@example.com", status="cancelled")
    data = client.get("/api/events/%d" % event.id).get_json()
    assert data["sold"] == 1
    assert data["remaining"] == 4


def test_get_unknown_event_returns_404_json(client):
    resp = client.get("/api/events/9999")
    assert resp.status_code == 404
    assert resp.get_json() == {"error": "event not found"}


def test_create_venue_returns_201_with_new_record(client):
    resp = client.post(
        "/api/venues", json={"name": "Barn", "city": "Concord, MA", "capacity": 12}
    )
    assert resp.status_code == 201
    body = resp.get_json()
    assert body["name"] == "Barn"
    assert body["id"] > 0
    assert [v["name"] for v in client.get("/api/venues").get_json()] == ["Barn"]


def test_create_venue_rejects_missing_fields(client):
    resp = client.post("/api/venues", json={"name": "Barn"})
    assert resp.status_code == 400
    assert "required" in resp.get_json()["error"]


def test_create_venue_rejects_non_positive_capacity(client):
    resp = client.post(
        "/api/venues", json={"name": "Barn", "city": "Concord, MA", "capacity": 0}
    )
    assert resp.status_code == 400


def test_attendee_detail_lists_their_tickets(client, event, past_event):
    buy(event, "Maya Chen", "maya@example.com")
    buy(past_event, "Maya Chen", "maya@example.com")
    maya = Attendee.get(Attendee.email == "maya@example.com")
    data = client.get("/api/attendees/%d" % maya.id).get_json()
    assert data["name"] == "Maya Chen"
    assert sorted(t["event_title"] for t in data["tickets"]) == [
        "Last Year Gala",
        "Spring Recital",
    ]
