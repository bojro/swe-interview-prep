"""Build app.db with sample data. Run directly: .venv/bin/python seed.py

populate() is also used by the test suite against an in-memory database.
"""
from datetime import datetime, timedelta
from decimal import Decimal

from pony.orm import db_session, flush

from app import create_app
from app.models import Author, Book, Review
from app.services.orders import cancel_order, place_order

AUTHORS = [
    # name, country, bio
    ("Jane Austen", "United Kingdom", "Novelist of manners; six completed novels, all still in print."),
    ("Leo Tolstoy", "Russia", "Realist novelist and moral philosopher."),
    ("Ursula K. Le Guin", "United States", "Science fiction and fantasy; the Earthsea and Hainish cycles."),
    ("Chinua Achebe", "Nigeria", "Novelist, poet and critic; the African Trilogy."),
    ("Gabriel Garcia Marquez", "Colombia", "Nobel laureate; magical realism."),
    ("Haruki Murakami", "Japan", "Novelist and translator; surreal, jazz-soaked fiction."),
    ("Toni Morrison", "United States", "Nobel laureate; editor, essayist, novelist."),
    ("Italo Calvino", "Italy", "Fabulist and essayist; the Oulipo years."),
]

BOOKS = [
    # title, author name, isbn, price, year, stock
    ("Pride and Prejudice", "Jane Austen", "9780141439518", "9.99", 1813, 14),
    ("Emma", "Jane Austen", "9780141439587", "10.99", 1815, 6),
    ("Persuasion", "Jane Austen", "9780141439686", "8.99", 1817, 3),
    ("War and Peace", "Leo Tolstoy", "9781400079988", "18.00", 1869, 5),
    ("Anna Karenina", "Leo Tolstoy", "9780143035008", "16.00", 1878, 9),
    ("The Death of Ivan Ilyich", "Leo Tolstoy", "9780553210354", "6.95", 1886, 11),
    ("A Wizard of Earthsea", "Ursula K. Le Guin", "9780547773742", "12.99", 1968, 20),
    ("The Left Hand of Darkness", "Ursula K. Le Guin", "9780441478125", "13.99", 1969, 7),
    ("The Dispossessed", "Ursula K. Le Guin", "9780061054884", "14.99", 1974, 2),
    ("Things Fall Apart", "Chinua Achebe", "9780385474542", "11.00", 1958, 16),
    ("No Longer at Ease", "Chinua Achebe", "9780385474559", "11.00", 1960, 4),
    ("Arrow of God", "Chinua Achebe", "9780385014809", "12.00", 1964, 0),
    ("One Hundred Years of Solitude", "Gabriel Garcia Marquez", "9780060883287", "15.99", 1967, 12),
    ("Love in the Time of Cholera", "Gabriel Garcia Marquez", "9780307389732", "15.00", 1985, 8),
    ("Chronicle of a Death Foretold", "Gabriel Garcia Marquez", "9781400034710", "12.00", 1981, 5),
    ("Norwegian Wood", "Haruki Murakami", "9780375704024", "14.95", 1987, 10),
    ("Kafka on the Shore", "Haruki Murakami", "9781400079278", "16.95", 2002, 7),
    ("The Wind-Up Bird Chronicle", "Haruki Murakami", "9780679775430", "17.00", 1994, 3),
    ("Beloved", "Toni Morrison", "9781400033416", "15.00", 1987, 9),
    ("Song of Solomon", "Toni Morrison", "9781400033423", "15.00", 1977, 6),
    ("Sula", "Toni Morrison", "9781400033430", "13.00", 1973, 1),
    ("Invisible Cities", "Italo Calvino", "9780156453806", "13.95", 1972, 8),
    ("If on a winter's night a traveler", "Italo Calvino", "9780156439619", "14.95", 1979, 4),
    ("The Baron in the Trees", "Italo Calvino", "9780544959118", "15.99", 1957, 6),
]

REVIEWS = [
    # isbn, reviewer, rating, body
    ("9780141439518", "Mara Levin", 5, "Still the sharpest comedy of manners ever written."),
    ("9780141439518", "Tom Okafor", 4, "Slow first fifty pages, then it flies."),
    ("9780141439518", "Priya Natarajan", 5, ""),
    ("9780141439587", "Mara Levin", 4, "Emma is insufferable and that is the point."),
    ("9780141439587", "Dev Patel", 3, "Preferred Persuasion."),
    ("9780141439686", "Dev Patel", 5, "Her quietest and best."),
    ("9781400079988", "Hannah Ruiz", 5, "Took me a winter. Worth every evening."),
    ("9781400079988", "Tom Okafor", 3, "The epilogue essays are a slog."),
    ("9780143035008", "Hannah Ruiz", 5, ""),
    ("9780143035008", "Luis Ferreira", 4, "Levin's chapters are the real book."),
    ("9780553210354", "Priya Natarajan", 5, "Seventy pages that rearrange you."),
    ("9780547773742", "Sam Whitfield", 5, "Read it at eleven, read it again at thirty. Both times right."),
    ("9780547773742", "Ada Kowalski", 4, ""),
    ("9780547773742", "Luis Ferreira", 5, "The shadow chapter alone."),
    ("9780441478125", "Ada Kowalski", 5, "The ice crossing is the best fifty pages in science fiction."),
    ("9780441478125", "Sam Whitfield", 4, "Takes patience early on."),
    ("9780061054884", "Ada Kowalski", 5, "An ambiguous utopia, exactly as promised."),
    ("9780061054884", "Nia Brooks", 3, "Admired more than enjoyed."),
    ("9780385474542", "Nia Brooks", 5, "Assigned in school, reread by choice."),
    ("9780385474542", "Tom Okafor", 5, ""),
    ("9780385474559", "Nia Brooks", 4, "Quieter sequel, sharper on the civil service."),
    ("9780385014809", "Luis Ferreira", 4, ""),
    ("9780060883287", "Hannah Ruiz", 5, "The opening sentence is a contract and it is honored."),
    ("9780060883287", "Mara Levin", 4, "Keep the family tree bookmarked."),
    ("9780060883287", "Dev Patel", 2, "Could not keep the Aurelianos apart."),
    ("9780307389732", "Priya Natarajan", 4, ""),
    ("9781400034710", "Sam Whitfield", 4, "A whodunit where everyone already knows."),
    ("9780375704024", "Ada Kowalski", 3, "Sadder than the cover suggests."),
    ("9780375704024", "Nia Brooks", 4, ""),
    ("9781400079278", "Luis Ferreira", 5, "Cats talk. Fish fall. It works."),
    ("9781400079278", "Hannah Ruiz", 4, ""),
    ("9780679775430", "Sam Whitfield", 5, "The well. That is all."),
    ("9781400033416", "Mara Levin", 5, "Not a ghost story. A grief story."),
    ("9781400033416", "Nia Brooks", 5, ""),
    ("9781400033423", "Tom Okafor", 4, "Milkman is a frustrating guide and a perfect one."),
    ("9781400033430", "Priya Natarajan", 4, ""),
    ("9780156453806", "Dev Patel", 5, "Read one city a night."),
    ("9780156453806", "Ada Kowalski", 5, ""),
    ("9780156439619", "Luis Ferreira", 4, "You are about to begin reading a review."),
    ("9780544959118", "Hannah Ruiz", 4, "Cosimo never comes down and you never want him to."),
]

ORDERS = [
    # customer email, items (isbn, quantity), final status
    ("mara@example.com", [("9780141439518", 1), ("9780141439686", 1)], "paid"),
    ("tom.okafor@example.com", [("9781400079988", 1)], "paid"),
    ("hannah.r@example.com", [("9780060883287", 2), ("9780307389732", 1)], "pending"),
    ("ada.k@example.com", [("9780547773742", 3)], "paid"),
    ("dev@example.com", [("9780156453806", 1), ("9780156439619", 1)], "pending"),
    ("sam.w@example.com", [("9780679775430", 1)], "cancelled"),
    ("nia.brooks@example.com", [("9780385474542", 1), ("9781400033416", 1), ("9781400033430", 1)], "paid"),
    ("luis.f@example.com", [("9781400079278", 1)], "pending"),
]


def populate():
    """Insert the sample rows. Must run inside a db_session on an empty database."""
    authors = {}
    for name, country, bio in AUTHORS:
        authors[name] = Author(name=name, country=country, bio=bio)

    books = {}
    for title, author_name, isbn, price, year, stock in BOOKS:
        books[isbn] = Book(
            title=title,
            author=authors[author_name],
            isbn=isbn,
            price=Decimal(price),
            published_year=year,
            stock=stock,
        )

    # Spread review dates over the past three months so the home page has a sensible order.
    start = datetime(2026, 7, 10, 9, 0)
    for i, (isbn, reviewer, rating, body) in enumerate(REVIEWS):
        Review(
            book=books[isbn],
            reviewer=reviewer,
            rating=rating,
            body=body,
            created_at=start + timedelta(days=2 * i, hours=i % 7),
        )

    # Ids are assigned when rows reach the database, so flush before using book.id.
    flush()
    placed = datetime(2026, 9, 1, 12, 30)
    for i, (email, items, status) in enumerate(ORDERS):
        order = place_order(email, [{"book_id": books[isbn].id, "quantity": qty} for isbn, qty in items])
        order.created_at = placed + timedelta(days=4 * i, hours=i)
        if status == "cancelled":
            cancel_order(order)
        else:
            order.status = status


if __name__ == "__main__":
    app = create_app()
    with db_session:
        if Author.select().count():
            raise SystemExit("app.db already has data; delete it first (./run.sh seed does this)")
        populate()
    print(f"seeded {app.config['DATABASE']}")
