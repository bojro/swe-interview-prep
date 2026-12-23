from conftest import buy


def test_index_lists_upcoming_and_past_events_separately(client, event, past_event):
    resp = client.get("/")
    assert resp.status_code == 200
    html = resp.get_data(as_text=True)
    assert html.index("Spring Recital") < html.index("Past events")
    assert html.index("Last Year Gala") > html.index("Past events")


def test_index_with_no_events_shows_empty_state(client):
    html = client.get("/").get_data(as_text=True)
    assert "Nothing scheduled yet." in html


def test_event_detail_shows_seats_remaining(client, event):
    buy(event, "Maya Chen", "maya@example.com")
    buy(event, "Luis Ortega", "luis@example.com")
    html = client.get("/events/%d" % event.id).get_data(as_text=True)
    assert "2 of 5 seats sold" in html
    assert "3 remaining" in html


def test_event_detail_marks_sold_out(client, event):
    for i in range(5):
        buy(event, "Person %d" % i, "p%d@example.com" % i)
    html = client.get("/events/%d" % event.id).get_data(as_text=True)
    assert "Sold out." in html


def test_unknown_event_returns_404(client):
    assert client.get("/events/9999").status_code == 404


def test_venue_page_lists_its_events(client, venue, event):
    html = client.get("/venues/%d" % venue.id).get_data(as_text=True)
    assert "Town Hall" in html
    assert "Spring Recital" in html
