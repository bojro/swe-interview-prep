from datetime import date, timedelta

import pytest

from app.services.lending import LendingError, check_in, checkout, current_loan, open_loans
from conftest import add_member, add_tool, lend


def test_checkout_sets_due_date_from_the_tools_loan_days(drill, member):
    loan = checkout(drill, member)
    assert loan.borrowed_on == date.today()
    assert loan.due_on == date.today() + timedelta(days=7)
    assert loan.returned_on is None
    assert current_loan(drill).id == loan.id


def test_checkout_refuses_a_tool_that_is_already_out(drill, member):
    lend(drill, add_member("Tobias Okonjo"))
    with pytest.raises(LendingError) as error:
        checkout(drill, member)
    assert "already out" in str(error.value)


def test_checkout_refuses_a_member_with_three_tools_out(drill, member):
    for number in range(3):
        lend(add_tool("HD-1%d" % number, "Chisel %d" % number), member)
    with pytest.raises(LendingError) as error:
        checkout(drill, member)
    assert "already has 3 tools out" in str(error.value)
    assert current_loan(drill) is None


def test_returned_tools_do_not_count_towards_the_limit(drill, member):
    for number in range(3):
        lend(add_tool("HD-1%d" % number, "Chisel %d" % number), member, days_ago=9, returned_days_ago=2)
    assert open_loans(member) == []
    assert checkout(drill, member).member_id == member.id


def test_check_in_puts_the_tool_back_on_the_shelf(drill, member):
    loan = lend(drill, member, days_ago=2)
    check_in(loan)
    assert loan.returned_on == date.today()
    assert current_loan(drill) is None


def test_check_in_twice_is_refused(drill, member):
    loan = lend(drill, member, days_ago=5, returned_days_ago=1)
    with pytest.raises(LendingError):
        check_in(loan)
    assert loan.returned_on == date.today() - timedelta(days=1)


def test_a_loan_is_overdue_only_after_its_due_date_and_only_while_out(drill, plane, member):
    due_today = lend(drill, member, days_ago=7)
    late = lend(plane, member, days_ago=15)
    assert not due_today.is_overdue
    assert late.is_overdue
    check_in(late)
    assert not late.is_overdue
