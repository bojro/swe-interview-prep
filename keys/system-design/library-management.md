# INTERVIEWER KEY: library management (object-oriented design, 35 min)

Sealed. Read privately before the round. Level: core. A modeling problem: the test is whether the
candidate separates a title from a physical copy and gives a loan its own object.

## READ THIS OUT, THEN STOP TALKING
> Design the classes for a library management system.

## ANSWERS - only if asked
**How big?** One branch. Tens of thousands of books. Popular titles have several copies.
**Who uses it?** Members borrow and return. Librarians add and remove copies and register members.
**Borrowing rules?** A member may have 5 items out at once. A loan lasts 14 days.
**Late returns?** 25 cents a day for each late item, charged when it is returned.
**Unpaid fees?** A member who owes more than $10 cannot borrow until they pay.
**Search?** By title, author or ISBN.
**Does the library care who had a copy in the past?** Yes. They look it up when a copy comes back damaged.
**Renewals? Reserving a book that is out?** Not yet.
**Other kinds of item, other kinds of member?** Books and ordinary members only, for now.
**Database?** In memory is fine.
**Code or diagram?** Class outline first, then real code or close pseudocode for the main methods. Python is
fine.

## THE CLASSES AND RELATIONSHIPS A GOOD ANSWER ARRIVES AT
- `Library`: the catalog, the members and the loans. Offers `checkout`, `return_copy`, `search`,
  `add_copy`, `remove_copy`, `register_member`.
- `Book` (or `Title`): ISBN, title, author. One per title, however many copies exist.
- `BookCopy`: barcode, which title it is, status (available, on loan, removed).
- `Member`: id, name, amount owed. Their current loans can be found through the loans.
- `Loan`: copy, member, date out, date due, date returned. A new one for every borrowing; kept afterward
  as the history.
- The rules (5 items, 14 days, 25 cents, $10) in one place: constants on a small policy object or at the
  top of the library class, not scattered through the methods.

Relationships: a title has many copies; a member has many loans over time; a loan joins one member and one
copy; at most one open loan per copy.

## THE METHODS WORTH WRITING OUT
- `checkout(member, copy, today)`: refuse unless the copy is available, the member has fewer than 5 open
  loans, and the member owes $10 or less. Then create a loan due in 14 days and mark the copy on loan.
- `return_copy(copy, today)`: find the open loan for the copy; set the return date; days late is today
  minus the due date, never below zero; add days late times 25 cents to what the member owes; mark the
  copy available.
- Trace to ask for: borrowed March 1, due March 15, returned March 19. Four days late: $1.00.
- Money in whole cents. Search by ISBN through a dictionary; a simple scan for title and author is fine.

## PUSH BACK
1. If there is one `Book` class with a count of copies: "Two copies of the same title are out. One comes
   back damaged. Which member had it?"
2. If the borrower and due date are fields on the copy with no loan object: "Who borrowed this copy last
   month?"

## CHANGES TO INJECT
**Change 1, at about minute 22:**
> "Members want to place a hold on a title when every copy is out. When a copy comes back, the first
> person waiting gets it and has 3 days to collect it."

What to look for: the waiting list belongs to the title, not to a copy. `return_copy` checks the list:
if someone is waiting, the copy becomes "on hold" for that member with an expiry date and is not available
to anyone else. `checkout` lets that member, and only that member, take it. A hold that expires passes to
the next person. Candidates who had no title/copy split have nowhere to put the list; watch whether they
fix the model or attach the list to a copy.

**Change 2, at about minute 29:**
> "Faculty members can borrow 20 items for 90 days. Students stay at 5 and 14. And the library now lends
> DVDs, which go out for 7 days whoever borrows them."

What to look for: the limits are looked up from the member's type and the item's type in one place, and
`checkout` asks for them. If the rules were already gathered together, this is a small change. Weak: `if
faculty` and `if dvd` branches added inside `checkout` and `return_copy`, or a subclass for every
combination. Good candidates ask whether the 25-cent fee and the 5-item count apply to DVDs (answer: same
fee; DVDs count toward the same limit).

## MISTAKES JUNIORS USUALLY MAKE HERE
- Not asking about the borrowing rules and inventing them.
- One class for title and copy together.
- No loan object, so no history and nowhere to put the due date cleanly.
- `Librarian` and `Member` subclasses of `Person` with all the logic placed in them and nothing in the
  library.
- The numbers 5, 14 and 0.25 typed directly into several methods.
- All classes and fields, and no `checkout` written by minute 20.
- Forgetting one of the three checkout checks.

## PASS vs STRONG PASS at this level
- **Pass:** asks the rules, separates title from copy (possibly after the first pushback), has a loan object,
  writes `checkout` with all three checks and `return_copy` with the fee, and adds holds in a workable way.
- **Strong pass:** also has the split and the loan before any pushback, keeps the rules in one place so
  change 2 is small, puts the hold list on the title and handles expiry, and traces the fee example.

## DEBRIEF CHECKLIST
- [ ] asked about borrowing limits, loan length and fees
- [ ] title and copy are separate classes
- [ ] loan is its own object and is kept as history
- [ ] at most one open loan per copy
- [ ] `checkout` has all three checks
- [ ] `return_copy` computes late days and the fee correctly
- [ ] traced an example
- [ ] rules in one place
- [ ] money in whole cents
- [ ] change 1: hold list on the title; copy held for one member; expiry
- [ ] change 2: limits looked up by member and item type, not branched everywhere
- [ ] no logic-free inheritance
