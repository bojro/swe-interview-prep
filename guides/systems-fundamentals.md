# The systems-fundamentals track (optional)

Read this before deciding whether to spend time on operating-system, memory, concurrency,
networking and C++ questions. It was written from public sources (three firms' published
interview guidance, candidate reports and prep guides), not from first-hand interviewing.
The sources are listed on the Systems page.

## Should you do this at all?

Only if you are applying for software roles at trading firms, or for teams that work
close to the machine: operating systems, databases, networking, storage, embedded
software, performance-sensitive infrastructure. For general software roles the answer is
no. Those loops are coding rounds and a behavioral round, and this material is rarely
asked.

What the sources establish, and how firmly:

- **The coding rounds are ordinary coding rounds.** Reports from these firms describe
  standard data-structure and algorithm problems, often behind a timed online assessment.
  One thread about intern interviews advises being quick at medium and hard problems, and
  reports about systems roles at hardware companies describe easier algorithm questions
  than at large software companies. Nothing points to a different kind of problem. Finish
  the LeetCode list first.
- **These firms also ask how one machine works.** Two trading firms say so in their own
  interview guidance. One names memory, I/O and process management. The other names
  computer architecture, networking, concurrency and memory management. Candidate reports
  list the same topics. This is the best-supported claim in the track.
- **How often an intern or new graduate is asked, and at what depth, is not established.** One
  firm's published guidance describes a programming interview in a language of your
  choice and mentions none of this. One new graduate reported that only a few of the
  firms they interviewed with asked these questions. A thread about intern interviews
  says the C++ questions stay shallow. Prep guides say that intern and new-graduate loops
  lean on the assessment and the data-structure rounds, and that the deeper rounds are
  for experienced hires. Most of the detailed topic lists come from people with years of
  experience.
- **For low-level roles outside trading** (chip makers, embedded and systems software),
  the reports say operating systems, C and computer architecture count for more than hard
  algorithm problems. Those reports are few, and some are years old.

Skip this track if your targets are general software roles, if you have not finished the
LeetCode list, or if your interviews are less than two weeks away and nobody has
mentioned fundamentals. Do it if a recruiter, an interview guide or the job posting says
"systems", "operating systems", "low latency", "computer architecture" or "C++". Before
you spend any time here, ask your recruiter: "Is there a fundamentals or systems round,
and may I interview in Python?" Recruiters answer that.

If you are unsure and have spare time, do the core blocks for operating systems, memory
and concurrency, and the first two labs. That is roughly 10 to 13 hours and covers what is
reported most. The four language-neutral areas come to roughly 12 to 15 hours, the C++
blocks to 7.5 to 9.5, and the six labs to 7 to 11.

## Should you do the C++ part?

Do it if the role is a C++ role or you intend to interview in C++. The reports are
consistent that roles with C++ in the title ask about the language itself: object
lifetime, copying and moving, smart pointers, virtual functions, how a vector grows.

Skip it if you interview in another language, and check first that you may. Of the three
firms that publish guidance, one accepts any language, one names C++, Java and Python,
and one says that some of its roles require C++ or Python and others leave the choice to
you. In that case do the four language-neutral areas and expect the same questions to be
put through your own language.
For Python that means knowing what the global interpreter lock does and does not protect,
why threads do not speed up CPU-bound Python code in the default build and what you would
use in their place, that a free-threaded build without the lock exists (Python 3.13 and
later), and that a list holds pointers to objects and not the objects themselves. The
concurrency area has a block on this, "Python threads and the GIL"; skip that block if you
do not interview in Python. The keys make allowances for Python answers. This paragraph is
an inference from the firms' advice to know your chosen language well; no source spells
it out.

Two cautions. The C++ blocks assume you can already write a class and a loop in C++. If
you have never written any, eight hours here will not teach you the language; work
through the early chapters of learncpp.com first, which is a matter of weeks and not
hours. And do not put C++
on your resume on the strength of this track. Interviewers ask about what the resume
claims.

## The order to study in

Go through the areas in the order they appear on the page: operating systems, memory,
concurrency, networking, and then C++ if you are doing it. Later blocks lean on earlier
ones: caches assume virtual memory, and sockets assume file descriptors.

The operating-system and networking blocks describe Unix, and Linux where systems differ,
because that is what these firms run. File descriptors, fork and exec, signals and epoll
have other names or shapes on Windows (handles, CreateProcess, completion ports), and
macOS uses kqueue where Linux uses epoll.

Within an area, do the blocks marked core first. The ones marked stretch are mostly asked
of experienced candidates. Do them if the role is in infrastructure or you have time to
spare.

When you finish an area, say "run a systems quiz" to Claude. It asks one question from
each block and pushes on your answers, and its debrief lists the blocks to go back to. Do
a lab once you have studied the blocks it lists under `needs`. Put your code in
`my/labs/<lab-id>/` and say "review my lab" when it works.

## Using the readings without reading whole textbooks

Each block names one or two readings, down to the chapter and section, with the minutes
they should take. Read those sections and stop. Operating Systems: Three Easy Pieces is
about seven hundred pages and this track uses parts of twelve chapters.

For each block:

1. Read what it is and how it is asked.
2. Try its check questions aloud before you read anything. Write down which ones you
   could not answer.
3. Read the named sections, looking for those answers.
4. Close the reading and answer each question aloud again, in under two minutes.
5. Come back to the block in the quiz a few days later.

Some notes on the sources themselves. CS:APP is not free; the links go to the lecture
slides of the course that is taught from it, and the labels give the matching chapter if
you own the book. Watch the conference talks at one and a half times speed and only the
part the block names. cppreference is a reference: look things up in it and do not try to
read it through. The C++ Core Guidelines answer "what should I write here?" once you
know the language, and make a poor first reading.

The labs are where the reading turns into something you can explain. A candidate who has
written a blocking queue and watched it hang can answer the follow-up questions; one who
has read about it usually cannot.

## What interviewers at this level are listening for

The firms' own guidance agrees on this more than on anything else. They want to hear how
you reason. One firm describes the technical interview as a discussion of the kind you
would have with a colleague, and two of the three tell candidates to say plainly when
they do not know something.

In practice that comes to four things. You can say what happens, one step after another,
where a weaker answer gives the name and stops. You can give one cost or consequence of
each mechanism.
When a question goes past what you know, you say so and reason from what you do know.
And you can connect an answer to code you would write, such as why you chose a vector
over a list.

Nobody expects a new graduate to know scheduler algorithms, how to design a lock-free
queue, or the internals of a kernel. A confident wrong answer does more damage than "I
don't know".

The sources disagree on the style of the round. The firms describe a conversation. Some
candidates describe twenty quick questions with no time to think. Prepare for both: have
a thirty-second answer to every check question, and be able to go deeper when asked.
