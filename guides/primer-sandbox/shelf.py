"""A tiny lending shelf: the data layer of the sandbox app.

Nothing here is tricky. It exists so you can practise finding your way around
a small codebase, running its tests, and reading a failure.
"""


class Shelf:
    def __init__(self):
        # title -> number of copies currently on the shelf
        self._copies = {}
        # title -> list of borrower names, oldest loan first
        self._loans = {}

    def add(self, title, copies=1):
        """Put `copies` copies of `title` on the shelf. Returns the new count."""
        if copies < 1:
            raise ValueError("copies must be at least 1")
        self._copies[title] = self._copies.get(title, 0) + copies
        return self._copies[title]

    def available(self, title):
        """How many copies of `title` can be borrowed right now."""
        return self._copies.get(title, 0)

    def borrow(self, title, who):
        """Lend one copy of `title` to `who`. Returns True if a copy was free."""
        if self._copies.get(title, 0) < 1:
            return False
        self._copies[title] -= 1
        self._loans.setdefault(title, []).append(who)
        return True

    def give_back(self, title, who):
        """`who` returns `title`. Returns True if they had it on loan."""
        borrowers = self._loans.get(title, [])
        if who not in borrowers:
            return False
        borrowers.remove(who)
        return True

    def borrowers(self, title):
        """Names of everyone who has `title` out, oldest loan first."""
        return list(self._loans.get(title, []))

    def titles(self):
        """Every title the shelf knows about, in alphabetical order."""
        return sorted(self._copies)
