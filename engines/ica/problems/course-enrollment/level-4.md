# Level 4: Combining Sections

Two sections of one course can be folded together, and the registrar can replay what happened to any student. Level 3 rules, timestamps included, still apply.

## New Operations

### `combine(target_id, source_id, timestamp)`
Return `False` and change nothing if either section does not exist, the two ids are the same, or the courses differ. Otherwise return `True` and, at the call's timestamp:

1. The target's capacity becomes the sum of the two capacities.
2. Seats and outstanding offers in the source move to the target. Offers keep their expiry time.
3. The waitlists merge, ordered by the timestamp at which each student joined the waitlist, earliest first. On equal timestamps, target students come before source students, and students from the same section keep their order. A student's join time survives any number of combines.
4. The source no longer exists. Its id may be used again by `add_section`.
5. The target keeps its own offer window. Seats that are now free go to the merged waitlist under the usual rules.

Moved students now have their place in the target.

### `get_history(student_id, timestamp)`
Return the student's events, oldest first, as `"<time>:<section_id>:<event>"`. Return an empty list if there are none.

`<time>` is when the event took effect. For an expiry and for the offer or seat it passes on, that is the expiry time, not the time of the call that noticed. Events at the same time appear in the order they took effect. Recorded entries never change.

| Event | Recorded when the student |
|---|---|
| `enrolled` | gets a seat: through `enroll`, from the waitlist when the window is 0, or by `accept` |
| `waitlisted` | joins a waitlist |
| `offered` | receives an offer |
| `expired` | loses an offer because it ran out |
| `dropped` | gives up a seat, offer or waitlist spot through `drop` |
| `moved` | is carried from the source into the target by `combine`. The entry uses the target's id and comes before any seat or offer gained in the same call |

## Example

```
r = Registrar()
r.add_section("CS-A", "CS", 2, 1)
r.add_section("CS-B", "CS", 1, 1)
r.enroll("ann", "CS-A", 2)              # "enrolled"
r.enroll("ben", "CS-B", 3)              # "enrolled"
r.enroll("cat", "CS-B", 4)              # "waitlisted"
r.combine("CS-A", "CS-B", 9)            # True  (3 seats: ann, ben, and a free one for cat)
r.get_roster("CS-B", 9)                 # None
r.get_history("cat", 9)                 # ["4:CS-B:waitlisted", "9:CS-A:moved", "9:CS-A:enrolled"]
```
