# INTERVIEWER KEY: elevator system (object-oriented design, 45 min)

Sealed. Read privately before the round. Level: core, and the hardest of the four class-design problems:
it has a scheduling rule as well as a model. Appears on nearly every list of class-design questions.

## READ THIS OUT, THEN STOP TALKING
> Design the classes for an elevator system in a building.

## ANSWERS - only if asked
**How tall?** 20 floors, numbered 1 to 20.
**How many cars?** One. (You add more later as a change.)
**What buttons are there?** On each floor, an up button and a down button. Inside the car, one button per
floor.
**What is the goal?** Nobody should wait forever, and people should not be carried far out of their way.
It does not need to be the best possible schedule.
**How does time work?** Assume something calls a `step` function once per unit of time. In one step a car
moves one floor, or opens its doors, or closes them. No threads are needed.
**Capacity?** The car has a weight sensor. If it is overloaded, the doors stay open and it does not move.
**Priority service, express cars, fire mode?** Out of scope.
**Displays and sounds?** Leave them out.
**Code or diagram?** Class outline first, then real code or close pseudocode for the rule that picks the
next stop. Python is fine.

## THE CLASSES AND RELATIONSHIPS A GOOD ANSWER ARRIVES AT
- `ElevatorSystem` (or controller): owns the cars and receives every button press. `call(floor,
  direction)` for a floor button, `select(car, floor)` for a button inside a car, `step()` to advance time.
- `Car`: current floor, direction (up, down, idle), door state, the set of floors it still has to stop at,
  and a `step()` that moves it.
- `HallCall`: floor and direction. A press inside a car is just a floor added to that car's stops.
- `Direction` and `CarState` as named values: idle, moving, doors open (and later, out of service).
- With more than one car: a dispatcher function or object that decides which car answers a hall call.

Relationships: the system has cars; a car has a set of stops; hall calls are held by the system until
they are assigned to a car.

## THE RULE WORTH WRITING OUT: which stop next
The expected answer is the sweep: keep going in the current direction as long as there is a stop ahead;
stop at each requested floor on the way; when nothing is left ahead, reverse if there are stops behind,
otherwise go idle.

- Why not first come, first served: car at floor 1, requests arrive for 18, then 2, then 17. In arrival
  order it travels 17 + 16 + 15 = 48 floors. Sweeping up it stops at 2, 17, 18 and travels 17.
- Why not always the nearest request: a steady stream of requests near the car can leave a far floor
  waiting forever. The sweep reaches every floor within about two passes.
- Hall calls have a direction. A car going up should not normally stop for someone who pressed down; it
  picks them up on the way back. The candidate should make a decision here and state it.
- Trace to ask for: car idle at 5; someone at 8 presses down; someone inside presses 12. What is the
  order of stops? (With the usual rule: 12 first, then 8 on the way down. Stopping at 8 on the way up
  carries that person the wrong way. Either answer passes if the rule is stated and applied consistently.)
- `Car.step()`: if doors are open, close them (unless overloaded); else if the current floor is a stop,
  open doors and remove it; else move one floor in the current direction; choose a new direction when
  there is nothing ahead.

## PUSH BACK
1. "Why not just serve requests in the order they arrive?" (Expect the wasted travel, ideally with numbers.)
2. If they reach for threads, timers or event queues: "Do you need any of that if something calls step for
   you?" (No. A step function is simpler and can be tested.)

## CHANGES TO INJECT
**Change 1, at about minute 30:**
> "The building now has three cars."

What to look for: presses inside a car still go to that car. A hall call now needs a decision: which car.
That decision goes in one new place, and the car's own movement logic is untouched. A reasonable rule:
prefer a car already moving toward the floor in the same direction, otherwise the nearest idle car,
otherwise the car that will get there soonest. If hall calls had been stored straight into the single
car, they now have to be lifted up to the system; watch whether the candidate does that or copies logic
into each car.

**Change 2, at about minute 38:**
> "A car can be switched to out of service for maintenance at any time, even with stops assigned."

What to look for: one more state on the car. Its unanswered hall calls go back to the dispatcher to be
given to another car. People already inside are let out at the next floor, and their in-car stops are
dropped. The dispatcher skips cars that are out of service. With an explicit state this is small; with
flags it gets messy.

## MISTAKES JUNIORS USUALLY MAKE HERE
- Classes for buttons, doors, displays and floors, and no rule for where the car goes next.
- A plain queue of requests served in arrival order.
- Ignoring the direction of hall calls.
- Treating a press inside the car and a press on a floor as the same thing with no thought, so that with
  three cars an in-car press could be given to a different car.
- Threads and locks introduced with no need.
- A rule described in words and never written or traced.
- No idle state, so the car has no defined behavior with no requests.

## PASS vs STRONG PASS at this level
- **Pass:** asks about cars, buttons and how time works; has a system, a car with direction and stops, and
  the two kinds of request; writes a sweep rule (or reaches it after the first pushback) and traces it;
  adds more cars by adding a way to choose one.
- **Strong pass:** also explains the starvation risk of nearest-first, handles hall-call direction
  deliberately, keeps car logic unchanged through change 1, and treats out of service as a state with
  the reassignment worked out.

## DEBRIEF CHECKLIST
- [ ] asked about number of cars, buttons and how time advances
- [ ] classes: system, car, hall call, direction and state
- [ ] distinguished in-car presses from hall calls
- [ ] car has direction, state and a set of stops
- [ ] sweep rule stated
- [ ] rule written as code or close to it
- [ ] traced a concrete example
- [ ] explained why not arrival order, with travel counted
- [ ] idle behavior defined
- [ ] overload handled
- [ ] change 1: choosing a car in one place; car logic unchanged
- [ ] change 2: new state; hall calls reassigned; passengers let out
