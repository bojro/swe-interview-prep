from datetime import date

from app.services.lending import current_loan
from conftest import add_tool, lend


def test_tool_list_shows_each_tools_status(client, drill, plane, member):
    lend(plane, member, days_ago=20)
    html = client.get("/").get_data(as_text=True)
    assert "Cordless drill" in html
    assert "On the shelf" in html
    assert "Overdue, was due" in html


def test_tool_page_shows_who_has_it_and_the_loan_history(client, drill, member):
    assert "Nobody has borrowed this yet." in client.get("/tools/%d" % drill.id).get_data(as_text=True)
    lend(drill, member, days_ago=1)
    html = client.get("/tools/%d" % drill.id).get_data(as_text=True)
    assert "Out with Ines Varga" in html
    assert "still out" in html


def test_borrow_form_lends_the_tool_and_redirects_back(client, drill, member):
    resp = client.post("/tools/%d/borrow" % drill.id, data={"member_id": member.id})
    assert resp.status_code == 302
    html = client.get(resp.headers["Location"]).get_data(as_text=True)
    assert "Lent to Ines Varga." in html
    assert "Mark as returned" in html
    assert current_loan(drill).member_id == member.id


def test_borrow_form_shows_the_reason_when_a_loan_is_refused(client, drill, member):
    for number in range(3):
        lend(add_tool("HD-1%d" % number, "Chisel %d" % number), member)
    resp = client.post(
        "/tools/%d/borrow" % drill.id, data={"member_id": member.id}, follow_redirects=True
    )
    assert "Ines Varga already has 3 tools out" in resp.get_data(as_text=True)
    assert current_loan(drill) is None


def test_return_button_marks_the_loan_returned(client, drill, member):
    loan = lend(drill, member, days_ago=3)
    resp = client.post("/loans/%d/return" % loan.id, follow_redirects=True)
    assert "Cordless drill is back on the shelf." in resp.get_data(as_text=True)
    assert loan.returned_on == date.today()


def test_member_list_counts_the_tools_each_member_has_out(client, drill, plane, member):
    lend(drill, member, days_ago=2)
    lend(plane, member, days_ago=9, returned_days_ago=1)
    html = client.get("/members").get_data(as_text=True)
    assert "ines.varga@example.com" in html
    assert "<td>1</td>" in html


def test_unknown_tool_returns_404(client):
    assert client.get("/tools/9999").status_code == 404
