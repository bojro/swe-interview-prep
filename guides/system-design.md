# The design track (optional)

Read this before deciding whether to spend time on design interviews. It was written from
public sources (prep guides, candidate reports, published frameworks), not from
first-hand interviewing. The sources are listed on the Design page.

## Should you do this at all?

Probably not first. Most intern and new-graduate loops at large software companies are
coding rounds and a behavioral round, with no design round. The sources agree on that much
and disagree on the rest: some say entry-level design rounds are rare, some say they are
spreading, and none gives a number worth trusting. How often interns get one could not be
established at all.

When a design round does appear at this level, it is one of two kinds:

- **Object-oriented (class) design**: design the classes for a parking lot, a vending
  machine, a library. Reported most often for entry-level and intern loops.
- **Distributed-system design**, scaled down: a URL shortener, a rate limiter, a simple
  chat service. Reported for some new-graduate loops, more for backend and
  infrastructure roles.

Skip this track if your recruiter has told you the loop is coding and behavioral only, if
you have not finished the LeetCode list, or if your interviews are less than two weeks
away and nobody has mentioned design. Do it if a recruiter or an interview guide
mentions "design", "low-level design", "object-oriented design" or "architecture", or if
you are applying for backend or infrastructure roles at companies known to ask. The
cheapest step is to ask: "Will there be a design round, and is it class design or system
design?" Recruiters answer that.

If you are unsure and have spare time, do the four object-oriented problems and the first
three system problems. With the building blocks they need, that is roughly 14 to 18 hours
and covers what is most likely. The whole track is roughly 22 to 28 hours.

## Learning the building blocks

There are seventeen, each twenty minutes to an hour. For each one:

1. Read what it is, when you reach for it and what it costs. Spend the most time on the cost:
   interviewers ask "why not" more than "what".
2. Close the page and answer its check question out loud. If you cannot, read one outside
   explanation and try again the next day.
3. Ask Claude to "quiz me on design basics" once you have done a few. It asks the check
   questions and does not give answers first.

You do not need to know how any named product works inside. You need to be able to say
what a cache, a queue or an index does, when it helps and what it breaks.

## Practising a problem

A design round is a spoken exercise, and reading solved designs does not prepare you for
it. Reading a famous answer and repeating it is the most common way to fail, because the
first "why" exposes it.

1. Say "run a design mock" to Claude. It reads you one line and then waits.
2. Ask questions before you design anything. The facts (how many users, what matters)
   exist only if you ask for them.
3. Talk the whole time, and keep one current version of the design, typed or drawn.
4. Build the simplest thing that works for every feature you promised, and walk one
   request through it. Only then improve it.
5. Stop when the clock stops. Read the debrief, restudy the blocks it names, and redo
   the problem a week later for speed.

Do the problems in order. The ones marked stretch are mostly asked of experienced
candidates; do them only if you have time and want depth.

## What interviewers at this level look for

The sources agree closely here. Nobody expects a new graduate to design a system that
serves the world. They expect four things: you ask before you assume; you produce a
simple design that works; you can explain every part of it, including what it
costs, in a sentence; and you reason sensibly when the interviewer points at a weakness.
Saying "I don't know that, but here is how I would think about it" is a good answer. A
confident bluff is the worst one.

Two things the sources disagree on. First, who leads: some say a junior candidate should
drive the early part of the round, others that the interviewer expects to lead
throughout. Be ready to drive, and follow when the interviewer steers. Second, how much
arithmetic to do up front: some frameworks start with capacity estimates, others say to
skip them unless a number will change a decision. Do a short version and come back to it
when a choice depends on a number.

## Where to read more

Two publishers give away most of what this track assumes, and both are worth reading in
the original. Hello Interview's "System Design in a Hurry" and "Low-Level Design in a
Hurry" set out how a round is run, and their concept pages are the reading linked under
most building blocks on the Design page. Alex Xu's book System Design Interview is
published chapter by chapter on ByteByteGo, and when this was checked about two thirds
of the first volume could be read without paying, including the framework chapter and
"Scale from Zero to Millions of Users", which is the best single introduction.

The order of steps this kit uses for a round follows those frameworks. The problems, the
interviewer notes and the wording are the kit's own.

Both sites also publish full worked answers to the problems here. The Design page links
the free ones under each round. Read one only after you have sat the round and read your
debrief: reading an answer first feels like learning and leaves you unable to produce a
design yourself. They are written for experienced candidates, so expect them to go
further than your round did.

Both sites sell a paid tier and move pages in and out of it, so a link that was free
when checked may now show a preview.
