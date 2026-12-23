from datetime import date, timedelta

from conftest import add_member, lend


def test_list_tools_reports_availability_and_due_date(client, drill, plane, member):
    lend(drill, member, days_ago=2)
    data = client.get("/api/tools").get_json()
    assert [tool["tag"] for tool in data] == ["HD-03", "PW-01"]
    assert data[0]["available"] is True
    assert data[0]["due_on"] is None
    assert data[1]["available"] is False
    assert data[1]["due_on"] == (date.today() + timedelta(days=5)).isoformat()
    on_the_shelf = client.get("/api/tools?available=1").get_json()
    assert [tool["name"] for tool in on_the_shelf] == ["Hand plane"]


def test_create_loan_returns_201_with_the_due_date(client, drill, member):
    resp = client.post("/api/loans", json={"tool_id": drill.id, "member_id": member.id})
    assert resp.status_code == 201
    body = resp.get_json()
    assert body["tool"] == {"tag": "PW-01", "name": "Cordless drill"}
    assert body["member"]["name"] == "Ines Varga"
    assert body["due_on"] == (date.today() + timedelta(days=7)).isoformat()
    assert body["returned_on"] is None


def test_create_loan_for_a_tool_that_is_out_returns_409(client, drill, member):
    lend(drill, add_member("Tobias Okonjo"))
    resp = client.post("/api/loans", json={"tool_id": drill.id, "member_id": member.id})
    assert resp.status_code == 409
    assert "already out" in resp.get_json()["error"]


def test_create_loan_rejects_bad_input(client, drill, member):
    assert client.post("/api/loans", json={"tool_id": drill.id}).status_code == 400
    assert client.post("/api/loans", json={"tool_id": "1", "member_id": member.id}).status_code == 400
    assert client.post("/api/loans", json={"tool_id": 9999, "member_id": member.id}).status_code == 404


def test_member_detail_lists_only_the_tools_still_out(client, drill, plane, member):
    lend(drill, member, days_ago=10, returned_days_ago=4)
    lend(plane, member, days_ago=1)
    data = client.get("/api/members/%d" % member.id).get_json()
    assert data["email"] == "ines.varga@example.com"
    assert [loan["tool"]["name"] for loan in data["open_loans"]] == ["Hand plane"]


def test_get_unknown_member_returns_404_json(client):
    resp = client.get("/api/members/9999")
    assert resp.status_code == 404
    assert resp.get_json() == {"error": "member not found"}
