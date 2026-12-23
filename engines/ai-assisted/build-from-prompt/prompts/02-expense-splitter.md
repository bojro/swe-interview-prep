# Prompt 2: Expense splitter (command line)

## The prompt

A group of friends shares costs on a trip. Build a small tool that records who paid for what and who took
part, then tells the group who owes money to whom so that everyone ends up even. The answer should use as
few payments as is reasonable, and the amounts must add up exactly, to the cent.

## Ground rules

- Python 3, standard library only.
- Input is a plain text or CSV file of expenses that the program reads. You design the file layout. Each
  expense needs at least: who paid, the amount, what it was for, and which people share it.
- Run as `python3 split.py <file>` (or `python split.py <file>` on Windows).
- Money is handled in whole cents inside the program. No floating point for amounts.

## Acceptance checklist (you demo each line at the end)

1. Given a file of expenses, the program prints each person's balance: how much they paid, how much their
   share was, and the difference.
2. The balances always sum to exactly zero. Show this with an expense that does not divide evenly, such as
   10.00 split three ways, and explain where the leftover cent goes.
3. The program prints a list of payments ("Ana pays Ben 12.50") that brings every balance to zero.
4. For a group of N people it never prints more than N minus 1 payments.
5. An expense can be shared by a subset of the group, not only by everyone.
6. A person who only ever pays, or only ever owes, is handled correctly.
7. Bad input gets a clear message naming the line: a negative amount, a missing payer, an amount that is not
   a number, an expense shared by nobody.
8. At least four automated tests, including the uneven split and a case with three or more people where the
   payments are checked to settle every balance.

## Stretch goals (only if the checklist is done and verified)

- Unequal shares, for example "Ana 2 parts, Ben 1 part".
- An `--explain` flag that shows how each payment was chosen.
- A second input format (JSON) with the same results.
- A summary of spending per category.

## Things to decide (and say out loud)

How you pick who pays whom. Whether your method gives the fewest possible payments or only a small number,
and how you know. How names are matched ("ana" and "Ana").
