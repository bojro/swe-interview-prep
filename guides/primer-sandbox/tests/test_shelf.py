import pytest

from shelf import Shelf


def test_add_counts_copies():
    s = Shelf()
    assert s.add("Dune", 2) == 2
    assert s.add("Dune") == 3
    assert s.available("Dune") == 3


def test_add_rejects_zero_copies():
    with pytest.raises(ValueError):
        Shelf().add("Dune", 0)


def test_borrow_takes_a_copy():
    s = Shelf()
    s.add("Dune")
    assert s.borrow("Dune", "ana") is True
    assert s.available("Dune") == 0
    assert s.borrowers("Dune") == ["ana"]


def test_borrow_fails_when_none_left():
    s = Shelf()
    s.add("Dune")
    s.borrow("Dune", "ana")
    assert s.borrow("Dune", "ben") is False


def test_give_back_frees_the_copy():
    s = Shelf()
    s.add("Dune")
    s.borrow("Dune", "ana")
    assert s.give_back("Dune", "ana") is True
    assert s.borrowers("Dune") == []
    assert s.available("Dune") == 1


def test_give_back_by_a_stranger_fails():
    s = Shelf()
    s.add("Dune")
    assert s.give_back("Dune", "zed") is False


def test_titles_are_alphabetical():
    s = Shelf()
    s.add("Emma")
    s.add("Dune")
    assert s.titles() == ["Dune", "Emma"]
