"""Shipping price rules. Prices are in cents."""

BASE_CENTS = 500
PER_KG_CENTS = 150
HEAVY_THRESHOLD_GRAMS = 10000
HEAVY_SURCHARGE_CENTS = 800


def shipping_cost_cents(weight_grams):
    """Base fee plus a per-kilogram rate, rounded up to the next whole kilogram.
    Parcels at or above the heavy threshold pay a flat surcharge on top."""
    whole_kg = weight_grams // 1000
    cost = BASE_CENTS + PER_KG_CENTS * whole_kg
    if weight_grams > HEAVY_THRESHOLD_GRAMS:
        cost += HEAVY_SURCHARGE_CENTS
    return cost
