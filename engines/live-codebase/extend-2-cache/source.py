"""A stand-in for the price service. The real one takes about 300 ms per lookup."""


class UnknownSku(KeyError):
    pass


class PriceService:
    def __init__(self, prices):
        self._prices = dict(prices)
        self.calls = 0

    def lookup(self, sku):
        """The current price of one item, in pence."""
        self.calls += 1
        if sku not in self._prices:
            raise UnknownSku(sku)
        return self._prices[sku]

    def set_price(self, sku, pence):
        """What head office does when a price changes."""
        self._prices[sku] = pence
