# INTERVIEWER KEY: TCP and UDP (systems block, networking)

Sealed. Read privately before a quiz that includes `tcp-and-udp`. Level: core. The comparison is asked
almost everywhere networking is asked. "TCP is reliable, UDP is fast" is the answer every candidate gives;
grading starts after it.

## QUESTION 1
> What does TCP guarantee that UDP does not, and what does each guarantee cost?

**A strong answer at this level contains:**
- TCP: every byte arrives, in order and once, or the connection reports failure. It also paces the sender
  (flow control and congestion control). It is a connection and a stream of bytes.
- UDP: none of that. It adds ports and a checksum to IP and keeps each message whole.
- What TCP's guarantees cost: a round trip for the handshake before any data; state and buffers on both
  ends; and head-of-line blocking, meaning one lost packet holds back everything behind it until it has been
  resent.
- What UDP costs: the application has to tolerate or repair loss, reordering and duplication, has no pacing
  unless it builds some, and should keep each message under about 1,400 bytes to fit one packet.

**Usual wrong or shallow answers:**
- "TCP is reliable and UDP is unreliable", full stop.
- "UDP is faster", with nothing about where TCP's time goes.
- "TCP guarantees delivery." It cannot if the network is down. It delivers in order or tells you it failed.

**Push with:**
1. "What exactly is head-of-line blocking?" (Because delivery is in order, bytes that arrived after a gap
   are held in the kernel until the missing piece is resent and arrives.)
2. "Can a UDP datagram be delivered with corrupted contents?" (Almost never. The checksum catches nearly
   all corruption and the datagram is dropped, so the application sees a loss. The checksum is only 16
   bits and is optional over IPv4, so it is a strong filter and no proof.)

## QUESTION 2
> You are sending live prices where only the newest value is useful. Which protocol would you pick, and what
> would you then have to handle yourself?

**A strong answer at this level contains:**
- UDP. When a packet is lost, resending an old price is worthless, and with TCP the newer prices would wait
  behind the resend. With UDP each message stands alone and the next update replaces the last.
- What the application then handles: a sequence number in each message to detect loss and discard stale or
  duplicate messages; a way to recover after a gap (a periodic full snapshot, or a request channel);
  messages small enough for one datagram; and a receiver that keeps up, because nothing slows the sender.
- A reasoned case for TCP is acceptable if it names the head-of-line cost and argues it is tolerable, for
  example across the public internet.

**Usual wrong or shallow answers:**
- "UDP, it is faster", with nothing about what now has to be handled.
- "TCP, because prices must be accurate", without seeing that a late price is a wrong price.

**Push with:**
1. "The receiver sees messages numbered 41, 42, 44. What should it do?" (It depends on the messages. If each
   carries the full current value, carry on: 44 replaces 43. If each is a change to apply, the gap has to be
   filled from a snapshot or a resend request.)
2. "Would you send orders to buy and sell the same way?" (No. An order has to arrive exactly once and in
   sequence, which is what TCP provides.)
3. "Exchanges publish prices over UDP multicast. What is multicast, and how does a receiver cope with
   loss?" (The sender transmits each datagram once to a group address, and the network delivers a copy to
   every machine that has joined the group, so one send reaches thousands of subscribers and none is
   served before another. TCP cannot do this, because a TCP connection has exactly two ends. Every message
   carries a sequence number. The exchange sends the same stream on two separate feeds, and the receiver
   takes whichever copy of each number arrives first and drops the other. A number missing from both feeds
   is a gap, which the receiver fills by asking for a resend or by taking a snapshot. The idea of a group
   address plus sequence numbers is enough; the two feeds are a bonus.)

## QUESTION 3
> A sender calls send twice on a TCP connection, 100 bytes each time. What might the receiver get from its
> reads, and how do applications mark where one message ends?

**A strong answer at this level contains:**
- TCP keeps no message boundaries. The receiver may get all 200 bytes in one read, or 100 and 100, or 50 and
  150, or 1 and 199: any split, always in order.
- So the application frames its messages: a length prefix (a fixed-size header giving the payload length), a
  delimiter such as a newline, or messages of a fixed size.
- The reader loops until it has a whole message and keeps any extra bytes for the next one.

**Usual wrong or shallow answers:**
- "Two reads of 100 bytes."
- "Each TCP packet is a message."
- Framing by timing: "wait a moment and see whether more arrives".

**Push with:**
1. "With a 4-byte length prefix, what does your read loop have to cope with?" (The 4 bytes can themselves
   arrive in pieces; then exactly that many bytes of payload; the byte order of the length; and a limit on
   the length, so a bad value cannot make you allocate gigabytes.)
2. "Does UDP have this problem?" (No. One receive returns exactly one datagram.)

## GRADING THIS BLOCK
- **Solid:** lists TCP's guarantees and at least head-of-line blocking as a cost, argues the price feed with
  what has to be built on UDP, and knows TCP is a byte stream that needs framing.
- **Shaky:** stops at reliable versus fast, or believes one send equals one receive.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
