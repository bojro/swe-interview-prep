# INTERVIEWER KEY: How a TCP connection works (systems block, networking)

Sealed. Read privately before a quiz that includes `tcp-connection-lifecycle`. Level: core. New graduates
are asked the handshake and loss detection. Congestion-control algorithms by name are for experienced
candidates; do not mark their absence down.

## QUESTION 1
> Describe the three steps that open a TCP connection. Why are two not enough?

**A strong answer at this level contains:**
- The client sends SYN carrying its starting sequence number x. The server answers SYN-ACK: its own starting
  sequence number y, and an acknowledgment of x + 1. The client sends ACK, acknowledging y + 1, and may send
  data with it. That is one round trip before data can flow.
- Why three: each side chooses a starting sequence number, and each needs the other's acknowledgment of it.
  After two messages the server would have no confirmation that the client received its number, or that the
  client is at the address it claims.
- The third message also stops a delayed duplicate SYN from an old connection opening a new one that nobody
  asked for.

**Usual wrong or shallow answers:**
- "SYN, ACK, SYN", or the three names with no idea what they carry.
- "Three, in case one gets lost."
- "The third confirms the connection", without saying what the server learns from it.

**Push with:**
1. "What does the server have to remember after it sends the SYN-ACK, and how can that be abused?" (A record
   of the half-open connection. A flood of SYNs from addresses that never answer fills that table; SYN
   cookies are the defence. The idea is enough.)
2. "How is a connection closed?" (Each direction is closed separately: one side sends FIN and gets an ACK,
   then the other does the same, four segments in all. The side that sent the first FIN then waits in the
   TIME_WAIT state before the connection is forgotten. A reset, RST, ends it at once with no such exchange.
   The outline is enough here; the `tcp-close-and-small-messages` block asks for the detail.)

## QUESTION 2
> How does a TCP sender find out that data was lost, and what does it do about it?

**A strong answer at this level contains:**
- Every byte has a sequence number, and each acknowledgment says "I have everything up to N".
- Timeout: the sender keeps a timer for unacknowledged data, set from the measured round-trip time. If it
  expires, the data is sent again and the timer is lengthened.
- Duplicate acknowledgments: when later data arrives past a gap, the receiver keeps acknowledging the same
  N. After three duplicates the sender resends the missing piece at once, without waiting for the timer.
- The sender also takes loss as a sign of congestion and slows down.

**Usual wrong or shallow answers:**
- "The receiver asks for it again" or "sends a negative acknowledgment".
- The timeout alone.
- "It cannot; the application has to acknowledge."

**Push with:**
1. "Why wait for three duplicate acknowledgments and not act on the first?" (The network can deliver packets
   out of order, so one or two duplicates may only be reordering.)
2. "What does a lost packet look like to the application?" (Only a delay: the read takes longer. This is
   where latency spikes on TCP come from.)

## QUESTION 3
> What is the difference between flow control and congestion control?

**A strong answer at this level contains:**
- Flow control protects the receiver. In every acknowledgment the receiver states how much buffer space it
  has left (the receive window), and the sender never has more than that outstanding. If the application
  reads slowly the window shrinks to zero and the sender stops.
- Congestion control protects the network between them. The sender keeps its own estimate (the congestion
  window) of how much the path can carry: it starts small, grows while acknowledgments keep arriving, and
  cuts back when loss signals congestion.
- The sender may have outstanding the smaller of the two windows. One is told to it by the peer; the other
  it has to infer.

**Usual wrong or shallow answers:**
- Treating them as one mechanism ("TCP slows down when there is too much data").
- Swapping which protects what.
- "Routers do congestion control."

**Push with:**
1. "Why does a new connection send a large response more slowly than one that has been open for a while?"
   (Slow start. A new connection begins with a small congestion window and needs several round trips to grow
   it.)
2. "The receiving application stops reading. What eventually happens to the sender's send calls?" (The
   receiver's buffer fills and its window goes to zero; the sender's kernel buffer then fills, and send
   blocks.)

## GRADING THIS BLOCK
- **Solid:** handshake with sequence numbers and the reason for the third message, both ways of detecting
  loss, and the two windows with what each protects.
- **Shaky:** recites SYN, SYN-ACK, ACK without what they carry, or knows only the timeout.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
