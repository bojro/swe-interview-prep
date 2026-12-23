# Parcel Lockers

Build the control system for a network of self-service parcel lockers: couriers drop parcels into lockers at a station, and each parcel gets a pickup code that opens its locker once.

## What You're Building

A class called `LockerNetwork`. It starts with lockers, deliveries and pickups, then grows station views, a notion of time with parcels that expire if nobody collects them, and lockers that are taken out of service while they still hold a parcel.

Lockers and parcels come in three sizes, `"S"`, `"M"` and `"L"`. A parcel fits a locker of its own size or any larger size.

## Levels

1. **Lockers, Deliveries and Pickups**: add lockers, deliver a parcel to a station, collect it with its code
2. **Station Views**: a station's locker report, and the busiest stations
3. **Time and Expiry**: every call carries the current time, and uncollected parcels expire
4. **Out of Service**: close a locker, move or queue its parcel, and bring lockers back
