# INTERVIEWER KEY: How numbers are stored (systems block, memory and CPU caches)

Sealed. Read privately before a quiz that includes `number-representation`. Level: core. Asked in every
language. Trading-firm interviewers care most about question 3, because prices and quantities are numbers
that have to come out exact. Exact figures are not required in question 1: "about two billion" is fine.

## QUESTION 1
> How is a negative integer stored in two's complement? What are the smallest and largest values of a
> signed 32-bit integer, and what happens when you add one to the largest?

**A strong answer at this level contains:**
- The top bit counts as minus 2 to the power 31 and the other bits count as usual. To negate a number,
  invert every bit and add one. Minus one is all ones.
- The range is -2,147,483,648 to 2,147,483,647, about plus or minus two billion. There is one more negative
  value than positive.
- Adding one to the largest value gives a bit pattern that reads as the smallest: the hardware wraps
  around. Java does exactly that, and so do NumPy arrays of fixed-width integers.
- What the language then says differs. In C and C++ signed overflow is undefined behavior, and unsigned
  arithmetic is defined to wrap. Python's own integers never overflow, because they grow as needed.

**Usual wrong or shallow answers:**
- "A sign bit followed by the magnitude."
- A range that is the same on both sides, or 2 to the power 32.
- "It throws an error", for a language where it does not.

**Push with:**
1. "Why two's complement, and not a sign bit and a magnitude?" (There is one representation of zero, and
   the same adder circuit works for signed and unsigned numbers.)
2. "Where does integer overflow bite in ordinary code?" (The midpoint `(lo + hi) / 2` in a binary search
   over a huge range. A price multiplied by a quantity in 32 bits. A 32-bit counter of milliseconds or of
   sequence numbers that wraps. `size - 1` on an unsigned size of zero. Any one is enough.)

## QUESTION 2
> What is the difference between big-endian and little-endian byte order? Which do network protocols use,
> and when does a program have to care?

**A strong answer at this level contains:**
- It is the order in which the bytes of one multi-byte value are laid out in memory. Little-endian puts the
  least significant byte at the lowest address, big-endian the most significant. The 32-bit value
  0x01020304 is stored as 04 03 02 01 on a little-endian machine and as 01 02 03 04 on a big-endian one.
- x86 machines and ARM machines as normally run are little-endian. The internet protocols put multi-byte
  fields in big-endian order, which is called network byte order.
- A program has to care whenever raw bytes leave it or enter it: writing a binary integer to a socket or a
  file, reading a binary format, or treating a buffer of bytes as an integer. It converts explicitly:
  `htonl` and `ntohl` in C, `struct.pack('>I', n)` or `n.to_bytes(4, 'big')` in Python.
- Values held in variables inside one program need no thought.

**Usual wrong or shallow answers:**
- "It is the order of the bits."
- "It reverses arrays" or "it reverses strings". It applies inside one multi-byte value only.
- "Only old machines are big-endian, so it no longer comes up." Every network header is.

**Push with:**
1. "How would you find out your own machine's byte order in code?" (Store the value 1 in a 4-byte integer
   and look at its first byte: 1 means little-endian. In Python, `sys.byteorder`.)
2. "Two programs exchange a record by copying a struct's bytes. What can go wrong besides byte order?" (The
   padding and the sizes of the fields can differ between compilers and machines. A format that crosses a
   wire is written down field by field, with sizes and byte order stated. Some market-data formats choose
   little-endian; the specification decides.)

## QUESTION 3
> Why does 0.1 + 0.2 not equal 0.3 in floating point, and why do trading systems usually keep prices as
> integers?

**A strong answer at this level contains:**
- A double stores a binary fraction: a sign, 53 significant bits and an exponent. One tenth has
  no finite expansion in binary, in the way one third has none in decimal, so what is stored is the nearest
  double, which is slightly off. The same holds for 0.2 and 0.3.
- The sum of the two rounded inputs is rounded again and lands on a different double from the one nearest
  to 0.3. It prints as 0.30000000000000004.
- So floats are not compared with `==`, small errors build up over many operations, and a double carries
  about 15 to 16 significant decimal digits.
- Prices: two amounts of money have to add up exactly and compare exactly, for example to decide whether
  two orders are at the same price. So a price is kept as a whole number of the smallest unit, cents or
  ticks, or as a fixed-point integer such as the price times 10,000. Integer addition and comparison are
  exact and fast.
- A decimal type (Python's `decimal.Decimal`) is the other exact choice, and slower.

**Usual wrong or shallow answers:**
- "Floating point is inaccurate" or "random", with no account of binary fractions.
- "Use more precision." A longer binary fraction still cannot hold one tenth.
- "Floats cannot represent decimals." One half and one quarter are exact.
- "Round the result at the end", as the whole answer for money.

**Push with:**
1. "Which of 0.5, 0.25 and 0.1 does a double hold exactly?" (0.5 and 0.25, which are powers of two. Not
   0.1.)
2. "How would you compare two doubles for equality?" (Take the absolute difference and compare it with a
   tolerance scaled to the size of the numbers, as `math.isclose` does, with the tolerance chosen from the
   problem. Or avoid the question by working in integers.)

## GRADING THIS BLOCK
- **Solid:** invert and add one with the 32-bit range and the wrap at the top, byte order with the network
  rule and when a program converts, and the binary-fraction reason for 0.1 + 0.2 with integers for money.
- **Shaky:** knows the facts as trivia (two's complement, big-endian, "floats are imprecise") without the
  mechanism or the consequence for code.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
