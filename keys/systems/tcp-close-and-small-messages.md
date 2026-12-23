# INTERVIEWER KEY: Closing a connection, and small messages (systems block, networking)

Sealed. Read privately before a quiz that includes `tcp-close-and-small-messages`. Level: core. Two topics
that share one block because both are about what TCP does around the edges of a conversation. Question 3,
the late small message, is the one trading-firm interviewers are reported to like.

## QUESTION 1
> One side of a TCP connection closes it. Which segments are exchanged before both sides have forgotten the
> connection, and which side is left waiting at the end, and why?

**A strong answer at this level contains:**
- The side that closes first, call it A, sends FIN, which means "I have nothing more to send". B
  acknowledges it. When B's application closes too, B sends its own FIN and A acknowledges that. Four
  segments, or three when B's ACK and FIN travel together.
- B forgets the connection as soon as its FIN is acknowledged. A enters the TIME_WAIT state and keeps the
  connection's record for twice the maximum segment lifetime, which is 60 seconds on Linux.
- Reason one: A's last ACK may be lost. B then sends its FIN again, and A has to be there to acknowledge it.
- Reason two: a delayed segment from the old connection must not be taken as part of a new connection
  between the same two addresses and ports. Waiting lets every old segment die out first.

**Usual wrong or shallow answers:**
- "close sends one message and the connection is gone."
- "Both sides wait" or "the server waits". It is whichever side closed first.
- "TIME_WAIT is a leak" or a timeout to tune away. It is there on purpose.

**Push with:**
1. "What is a half-closed connection, and when is it useful?" (After A's FIN is acknowledged, A can still
   receive and B can still send. A client uses it to say "that was my whole request" and then reads the
   reply to its end: `shutdown` for writing, where `close` gives up both directions.)
2. "A busy server is restarted and cannot bind its port. How is that connected to this?" (Connections the
   old process closed are still in TIME_WAIT on that port. SO_REUSEADDR lets the new process bind while
   they finish.)

## QUESTION 2
> What is the difference between a connection that ends with FIN and one that ends with RST? What does the
> program at the other end see in each case?

**A strong answer at this level contains:**
- FIN is the orderly end. Everything sent before it is delivered, and then the other program's read
  returns zero bytes, the end of the stream. That program may still send.
- RST is an abort. Both ends discard the connection at once, data that was in flight or not yet read can
  be lost, and there is no TIME_WAIT. The other program's next read or write fails with "connection reset
  by peer", and a write after that with "broken pipe".
- Where resets come from: a segment arrives for a connection the receiver has no record of, as when a
  machine crashed and came back, or when nobody is listening on the port; a program closes a socket while
  unread data is still waiting in it; a program closes with the linger option set to zero.

**Usual wrong or shallow answers:**
- "RST is a faster FIN."
- "The read returns zero in both cases."
- "A reset means the network failed." It is sent by the other machine's TCP.

**Push with:**
1. "You connect to a port that nobody is listening on. What comes back?" (An RST in answer to the SYN, and
   connect fails with "connection refused". If a firewall drops the SYN, nothing comes back and connect
   times out.)
2. "Your process is killed while it has connections open. What do the peers see?" (The kernel closes the
   sockets when the process exits, so they normally see FIN and read the end of the stream, or RST if
   unread data was waiting. If the whole machine loses power, they see nothing at all.)

## QUESTION 3
> A client sends a small request as two separate writes, and each reply arrives about 40 milliseconds late.
> What is happening, and what are two ways to fix it?

**A strong answer at this level contains:**
- Nagle's algorithm, on the sender: while data it has sent is still unacknowledged, further small writes
  are held back and combined, and go out when the acknowledgment arrives. It exists to stop a program
  flooding the network with tiny packets.
- Delayed acknowledgment, on the receiver: a lone segment is not acknowledged at once. The receiver waits
  a short time, 40 milliseconds on Linux and up to 200 elsewhere, hoping to send the ACK along with reply
  data.
- The two together: the first write goes out at once. The second is held by Nagle until the first is
  acknowledged. The server cannot reply, because it has only half the request, so it has no data to carry
  the ACK and waits for its timer. Nothing moves until that timer fires.
- Fix one: send the whole message in one write, by building it in a buffer first. With nothing
  unacknowledged, Nagle holds nothing back.
- Fix two: set the TCP_NODELAY option on the socket, which turns Nagle's algorithm off. Latency-sensitive
  systems do both.

**Usual wrong or shallow answers:**
- "The network is slow" or "a packet was lost and resent".
- "Set TCP_NODELAY", with no account of what was being delayed or why.
- "Call flush." The data has already left the program; the kernel is holding it.
- "Use UDP."

**Push with:**
1. "What does TCP_NODELAY cost?" (A program that writes in small pieces now sends a packet for each piece,
   each with about 40 bytes of headers. A program that writes each message once pays nothing.)
2. "Why is a request sent in a single write not delayed, even with Nagle on?" (Nagle holds data only while
   earlier data is unacknowledged. On an idle connection the first segment goes at once.)

## GRADING THIS BLOCK
- **Solid:** the FIN and ACK in each direction with TIME_WAIT on the side that closed first and one reason
  for it, FIN as end of stream against RST as an error, and the late message explained as Nagle meeting
  delayed ACK with at least one fix.
- **Shaky:** knows "four-way close" and "TCP_NODELAY" as names without what waits for what, or cannot say
  what the program sees on a reset.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
