import app as app_module
from shelf import Shelf


def client():
    # a fresh shelf for every test, so tests do not affect each other
    app_module.shelf = Shelf()
    app_module.shelf.add("Dune", 1)
    return app_module.app.test_client()


def test_list_books():
    res = client().get("/books")
    assert res.status_code == 200
    assert res.get_json() == [{"title": "Dune", "available": 1}]


def test_borrow_then_none_left():
    c = client()
    assert c.post("/books/Dune/borrow", json={"who": "ana"}).status_code == 200
    assert c.post("/books/Dune/borrow", json={"who": "ben"}).status_code == 409


def test_return_makes_it_available_again():
    c = client()
    c.post("/books/Dune/borrow", json={"who": "ana"})
    res = c.post("/books/Dune/return", json={"who": "ana"})
    assert res.status_code == 200
    assert res.get_json() == {"title": "Dune", "available": 1}
