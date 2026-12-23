"""The web layer of the sandbox: four routes in front of shelf.py.

Run it with:  flask --app app run
Then open http://127.0.0.1:5000/books in a browser.
"""

from flask import Flask, jsonify, request

from shelf import Shelf

app = Flask(__name__)
shelf = Shelf()
shelf.add("Dune", 2)
shelf.add("Emma", 1)


@app.get("/books")
def list_books():
    return jsonify([{"title": t, "available": shelf.available(t)} for t in shelf.titles()])


@app.post("/books")
def add_book():
    body = request.get_json(force=True)
    count = shelf.add(body["title"], int(body.get("copies", 1)))
    return jsonify({"title": body["title"], "available": count}), 201


@app.post("/books/<title>/borrow")
def borrow(title):
    who = request.get_json(force=True)["who"]
    if not shelf.borrow(title, who):
        return jsonify({"error": "no copy available"}), 409
    return jsonify({"title": title, "borrowers": shelf.borrowers(title)})


@app.post("/books/<title>/return")
def give_back(title):
    who = request.get_json(force=True)["who"]
    if not shelf.give_back(title, who):
        return jsonify({"error": "not on loan to that person"}), 404
    return jsonify({"title": title, "available": shelf.available(title)})
