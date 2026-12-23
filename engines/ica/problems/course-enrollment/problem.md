# Course Enrollment

Build the registration desk for a university term: course sections with a fixed number of seats, students who take a seat or queue for one, and the rules for who gets a seat when one opens up.

## What You're Building

A class called `Registrar`. It starts with sections, seats and first-come-first-served waitlists, then adds reporting, then time (a freed seat is offered to the next student for a limited period), and finally the ability to fold two sections into one and to replay what happened to any student.

## Levels

1. **Sections and Seats**: create sections, enroll, drop, read rosters and waitlists
2. **Schedules and Demand**: student schedules, demand ranking, capacity changes
3. **Seat Offers**: every call carries a timestamp, and a freed seat is held for the next student until the offer lapses
4. **Combining Sections**: fold one section into another, interleave the waitlists, report each student's history

## Ground rules for every level

- Ids and course names are non-empty, case-sensitive strings. Sort and compare them as plain strings.
- Arguments always have the right type. Handle only the failure cases each level names.
- A method that returns a list returns an empty list when there is nothing to list, unless the level says `None`.
