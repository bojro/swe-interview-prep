# Prompt 5: Flashcard quiz (command line)

## The prompt

Build a command-line flashcard trainer. It loads a deck of question and answer cards from a file, quizzes
the user, and remembers how well they know each card so that cards they get wrong come back sooner and
cards they know well come back less often. Progress is kept between sessions.

## The scheduling rule

Use five boxes, numbered 1 to 5. A new card starts in box 1. A correct answer moves the card up one box
(box 5 stays in box 5). A wrong answer sends it back to box 1. A card in box N is due again N squared days
after it was last reviewed: 1, 4, 9, 16 and 25 days. A card that has never been reviewed is due now.

## Ground rules

- Python 3, standard library only.
- The deck is a CSV file with two columns, `question` and `answer`. Progress is stored in a separate JSON
  file so the deck file is never modified.
- Run as `python3 quiz.py <deck.csv>` (or `python quiz.py <deck.csv>` on Windows). Write a small deck of at
  least ten cards to demo with.

## Acceptance checklist (you demo each line at the end)

1. Starting a session shows how many cards are due today, then asks the due cards one at a time.
2. After the user types an answer, the program shows whether it was right and, if not, the expected answer.
   Matching ignores letter case and spaces at the start and end.
3. A correct answer moves the card up a box, a wrong answer moves it to box 1, exactly as the rule says.
4. A card answered today is not asked again today, and comes back on the right day. You can show this
   without waiting, because "today" can be set with an option or an environment variable.
5. Quitting part way through a session (a quit command or Ctrl+C) keeps the progress made so far.
6. A `stats` command or option shows how many cards are in each box and how many are due.
7. Adding new rows to the deck file later works: new cards appear as due, old progress is kept.
8. A missing deck, an empty deck, or a row with a blank question gets a clear message, not a traceback.
9. At least four automated tests of the scheduling rule that do not need a person to type answers.

## Stretch goals (only if the checklist is done and verified)

- A limit on new cards per session.
- Accept several correct answers for one card, separated by `|` in the deck.
- Show the due cards in a sensible order (most overdue first) and explain the choice.
- A summary at the end of the session: asked, correct, and which cards went back to box 1.

## Things to decide (and say out loud)

How a card is identified so progress survives an edit to the deck. How the scheduling logic is separated
from the typing and printing so that it can be tested. What happens to progress for a card removed from the
deck.
