# INTERVIEWER KEY: parking lot (object-oriented design, 35 min)

Sealed. Read privately before the round. Level: core. The most commonly listed class-design problem.

## READ THIS OUT, THEN STOP TALKING
> Design the classes for a parking lot system.

## ANSWERS - only if asked
**How big?** Three levels, 100 spots on each.
**What kinds of vehicle?** Motorcycle, car and van.
**What kinds of spot?** Small, regular and large.
**Which vehicle fits where?** A vehicle may use a spot of its own size or bigger: a motorcycle fits
anywhere, a car needs regular or large, a van needs large. Give it the smallest free spot that fits.
**How do drivers get in and out?** One entrance and one exit. At the entrance the driver gets a ticket
naming a spot. At the exit the ticket is used to work out the fee.
**How is the fee worked out?** Per started hour, by vehicle type: motorcycle $1, car $2, van $3.
**If it is full?** Refuse entry when no spot fits that vehicle.
**Does anything need to be saved to a database?** No. In memory is fine.
**Reservations, lost tickets, electric charging, how payment is taken?** Out of scope.
**Code or diagram?** Class outline first, then real code or close pseudocode for the main methods. Python is
fine.

## THE CLASSES AND RELATIONSHIPS A GOOD ANSWER ARRIVES AT
- `ParkingLot`: holds the levels, the open tickets and the pricing object. Offers `park(vehicle)` and
  `leave(ticket, now)`.
- `Level`: holds its spots; can find a free spot of a given size.
- `Spot`: id, size, and whether it is free (or which vehicle is in it).
- `Vehicle`: plate and type. A type field or enum is enough. A subclass per vehicle type is acceptable
  only if they can say what differs; nothing does here.
- `SpotSize` and `VehicleType`: ordered values, with the fit rule written once, in one function.
- `Ticket`: id, vehicle, spot, entry time, exit time, fee. It links a vehicle to a spot for one stay.
- `Pricing` (any name): given vehicle type, entry and exit times, returns the fee. Kept apart from the lot.

Relationships: a lot has levels; a level has spots; a ticket refers to one vehicle and one spot; the lot
uses one pricing object.

## THE METHODS WORTH WRITING OUT
- `park(vehicle)`: for each spot size from the smallest that fits upward, look for a free spot; take the
  first found; mark it taken; create and return a ticket. Return nothing (or raise) when none fits.
- `leave(ticket, now)`: started hours = minutes parked divided by 60, rounded up; fee from the pricing
  object; free the spot; close the ticket.
- Trace to ask for: a car parks for 2 hours 10 minutes. Three started hours at $2 is $6.
- Scanning 300 spots is acceptable. Keeping a collection of free spots per size is better and worth a
  mention, not a requirement.

## PUSH BACK
1. If there are `Motorcycle`, `Car` and `Van` classes: "What does the Car class do that Vehicle does not?"
   (If nothing, a type field is simpler.)
2. If the fit rule appears in more than one place, or as a chain of comparisons on names: "Where would I
   look to change which vehicles fit a regular spot?"

## CHANGES TO INJECT
**Change 1, at about minute 22:**
> "Pricing is changing. A stay of 30 minutes or less is free, and no vehicle pays more than $20 in a day."

If asked: stays over 30 minutes are charged from the start as before. The $20 cap applies to each 24-hour
period of a stay, so a car parked for 30 hours pays $20 for the first 24 hours plus 6 hours at $2: $32.
A van parked 9 hours would have paid $27 and now pays $20.

What to look for: only the pricing object changes. If the fee was computed inside `ParkingLot.leave` or on
the ticket, they now have to dig it out; watch whether they move it to one place or patch it where it is.
Good candidates ask how the cap applies to a stay longer than a day.

**Change 2, at about minute 29:**
> "A second entrance is being added. Two cars arrive at the same moment and one regular spot is left."

What to look for: they see that find-a-spot and mark-it-taken must happen as one step, and say where the
lock goes (around the find-and-take inside the lot or level, not around the whole lot for the length of a
stay). The loser gets a large spot if one is free, or is refused. No class should need to change shape.

## MISTAKES JUNIORS USUALLY MAKE HERE
- Starting to write classes without asking about sizes, fit or pricing.
- An inheritance tree of vehicles and spots with no behavior in it.
- Exact-match fit (car to regular only), found out when asked about a motorcycle.
- No ticket object: entry time stored on the vehicle or the spot, so there is no record of a stay.
- Fee logic inside the lot class, tangled with freeing the spot.
- Only data classes and no method with logic in it by minute 20.
- Design patterns by name (factory, singleton, strategy) with nothing they are needed for.

## PASS vs STRONG PASS at this level
- **Pass:** asks the questions, lands on lot, level, spot, vehicle and ticket with a correct fit rule, writes
  `park` and the fee calculation correctly, and makes the pricing change without breaking anything else.
- **Strong pass:** also has the fit rule and pricing each in exactly one place before being asked, traces
  an example unprompted, and handles the second entrance with a correctly scoped lock.

## DEBRIEF CHECKLIST
- [ ] asked about vehicle and spot types and the fit rule
- [ ] asked how the fee is worked out
- [ ] classes: lot, level, spot, vehicle, ticket
- [ ] fit rule as "own size or larger", written once
- [ ] smallest fitting spot chosen
- [ ] ticket models one stay
- [ ] `park` written and correct, including the full case
- [ ] fee uses started hours; traced an example
- [ ] pricing separated from the lot (before or after change 1)
- [ ] change 1 absorbed in one place; asked about long stays
- [ ] change 2: atomic find-and-take, lock scoped sensibly
- [ ] no unneeded inheritance or patterns
