# INTERVIEWER KEY: vending machine (object-oriented design, 35 min)

Sealed. Read privately before the round. Level: core. The standard state-machine problem: the same action
means different things depending on what has happened so far.

## READ THIS OUT, THEN STOP TALKING
> Design the classes for a vending machine.

## ANSWERS - only if asked
**What does it sell?** Snacks and drinks. 20 slots; each slot holds one product at one price, up to 10 items.
**How do people pay?** Coins of 5, 10 and 25 cents, and $1 bills. All prices are multiples of 5 cents.
**What is the sequence?** The customer inserts money, then presses a slot button. If there is enough money
the item drops and change is returned. They may press cancel any time before the item drops and get their
money back.
**Change?** Given from the coins the machine is holding. If it cannot make the exact change, it refuses
the sale and the customer's money stays as credit.
**If the slot is empty?** Say so. The money stays as credit so they can choose something else or cancel.
**More than one customer at once?** No.
**Who else uses it?** An operator who restocks, sets prices and empties the cash. While the operator has it
open, it does not sell.
**Card payments?** Not yet.
**The hardware?** Assume functions exist to drop an item from a slot and to release coins. Assume they work.
**Code or diagram?** Class outline first, then real code or close pseudocode for the main method. Python is
fine.

## THE CLASSES AND RELATIONSHIPS A GOOD ANSWER ARRIVES AT
- `VendingMachine`: owns the current state, the slots, the cash holder and the customer's credit. Its
  public methods are the things a person can do: `insert_money`, `select(slot)`, `cancel`, and the
  operator's `open_for_service`, `close_service`, `restock`, `set_price`.
- `Slot`: product, price, quantity.
- `Product`: name (price may live on the slot or the product; either is fine if consistent).
- `CashBox` (any name): how many of each coin and bill the machine holds; can it make a given amount of
  change; take that change out.
- `State`: at least idle (no credit), has credit, dispensing, in service. Either an enum with the
  transitions handled in one place, or one class per state. Both pass. A set of true/false flags does not.
- `Denomination`: the accepted coins and bills as named values, in cents.

Relationships: the machine has slots, one cash box and one current state; a slot has a product.

## THE STATE TABLE (what each action does in each state)
| State | insert money | select | cancel |
|---|---|---|---|
| idle | credit goes up, move to has credit | "insert money first" | nothing |
| has credit | credit goes up | run the checks below | return credit, move to idle |
| dispensing | rejected or returned | ignored | ignored |
| in service | rejected | ignored | ignored |

## THE METHOD WORTH WRITING OUT: `select(slot)` in the has-credit state
Checks in order, each with its own message and no state change on failure:
1. the slot exists
2. it has stock
3. credit is at least the price
4. the cash box can make change of credit minus price

Then: move to dispensing; drop the item; reduce the quantity; add the inserted money to the cash box;
release the change; set credit to zero; move to idle.

- Trace to ask for: price $1.25, two $1 bills inserted. Change is 75 cents: three quarters.
- Making change: largest coin first is the natural answer and is fine at pass level. It can fail when
  coins are limited: to give 30 cents holding one quarter and three dimes and no nickels, largest-first
  takes the quarter and is stuck, though three dimes work. A strong candidate notices that "can it make
  change" needs a real search, or says plainly that largest-first may refuse a sale it could have made.
- Money in cents as whole numbers, not fractions of a dollar.

## PUSH BACK
1. If they use flags such as `has_money` and `is_dispensing`: "Can has_money be false while is_dispensing is
   true? What would that mean?"
2. If they build a class per state: "Is a class per state worth it for four states?" (Either answer is
   fine with a reason. What matters is that transitions are in one place and every action is defined in
   every state.)

## CHANGES TO INJECT
**Change 1, at about minute 22:**
> "The machine is getting a card reader. Customers can pay by card as well as cash."

If asked: with a card the customer selects the item first, then taps; the reader approves or declines
within a few seconds; there is no change and no credit.

What to look for: payment pulled out from the dispensing logic so that both kinds end in the same "paid,
now dispense" step; a new waiting-for-card state or equivalent, with cancel and decline handled; the cash
path left working. Weak: `if card` branches scattered through `select`.

**Change 2, at about minute 29:**
> "Items sometimes jam. The drop function now tells you whether the item actually came out."

What to look for: money is kept only after a confirmed drop. On failure: cash credit is returned or kept as
credit, a card charge is reversed, the quantity is not reduced, and the slot can be marked as faulty. This
exposes whether their order of operations was deliberate. If stock was reduced and money banked before the
drop, they have to reorder; see whether they notice.

## MISTAKES JUNIORS USUALLY MAKE HERE
- No states at all: `select` is one long function that assumes money is already in.
- Boolean flags that can contradict each other.
- Forgetting cancel, sold out or "cannot make change".
- Giving change without checking the machine has the coins.
- Money as floating-point dollars.
- A long detour into product and inventory classes while the state logic stays unwritten.
- An elaborate state pattern in which the sale itself never actually gets written.

## PASS vs STRONG PASS at this level
- **Pass:** asks about payment and the sequence, names the states, defines what select and cancel do in
  each, writes `select` with the checks in a sensible order, and adds card payment without rewriting it.
- **Strong pass:** also checks that change can be made before dispensing and sees the limit of
  largest-first, keeps money and stock updates after the confirmed drop, and covers the operator mode.

## DEBRIEF CHECKLIST
- [ ] asked how payment works and the order of steps
- [ ] asked about change and sold-out behavior
- [ ] classes: machine, slot, cash box, state
- [ ] explicit states, not flags
- [ ] every action defined in every state
- [ ] `select` written with ordered checks
- [ ] cancel returns credit
- [ ] change checked against coins held
- [ ] traced an example
- [ ] money in whole cents
- [ ] change 1: payment separated from dispensing
- [ ] change 2: nothing banked or decremented before a confirmed drop
