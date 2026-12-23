# INTERVIEWER KEY: Sockets (systems block, networking)

Sealed. Read privately before a quiz that includes `sockets`. Level: core. The oral form of the `tcp-echo`
lab. Python users know these calls by the same names, so no allowance is needed.

## QUESTION 1
> List the calls a TCP server makes, in order, from starting up to reading a client's first bytes, and say
> what each one does.

**A strong answer at this level contains:**
- socket: create the socket and get a descriptor for it.
- bind: attach it to a local address and port.
- listen: mark it as a listening socket and set the length of the queue of connections waiting to be
  accepted.
- accept: block until a client has connected, then return a new socket for that client along with the
  client's address.
- recv (or read) on the new socket: block until the client's bytes arrive.
- The kernel completes the handshake by itself; accept hands over a connection that is already open. The
  client's side is socket, then connect.

**Usual wrong or shallow answers:**
- Leaving out bind or listen, or putting them in the wrong order.
- Calling connect on the server.
- "accept performs the handshake."

**Push with:**
1. "The server restarts and bind fails with 'address already in use'. Why, and what is the usual fix?" (Old
   connections on that port are still in the TIME_WAIT state: the side that closed first keeps the
   connection's record for a while afterwards, 60 seconds on Linux. Set the SO_REUSEADDR option before
   bind. The `tcp-close-and-small-messages` block has the reasons for the state.)
2. "What does the number passed to listen mean?" (How many completed connections may wait to be accepted.
   Beyond it, new connections are refused or ignored.)

## QUESTION 2
> accept returns a new socket. Why does the server not talk to the client on the listening socket?

**A strong answer at this level contains:**
- The listening socket is not a connection. It is identified by the local address and port alone, and exists
  to receive new connections.
- A connection is identified by four values: the client's address and port and the server's address and
  port. accept returns a socket for that one connection, with its own buffers.
- The server can therefore hold many client sockets at once, all on the same local port, and still accept
  more. The server does not use a new port for each client.

**Usual wrong or shallow answers:**
- "Each client gets a new port on the server."
- "The listening socket is busy."

**Push with:**
1. "Two clients are connected to port 8080 and a packet arrives for port 8080. How does the kernel know
   which socket it belongs to?" (By the sender's address and port, which complete the four values.)
2. "How many connections can one server port take?" (The port is not the limit. Descriptors and memory are.)

## QUESTION 3
> recv returns zero bytes. What does that mean, and how is it different from recv blocking?

**A strong answer at this level contains:**
- Zero bytes means the peer has closed its sending side in the normal way: the end of the stream. No more
  data will come, and the right thing is to finish and close.
- Blocking means recv has not returned at all: the connection is open and nothing has arrived yet.
- On a non-blocking socket "nothing yet" is reported as an error (would block), and still not as zero.
- A connection that breaks abruptly shows up as an error (connection reset). A peer that vanishes without a
  word, as in a power cut, shows up as nothing at all, which is why long-lived connections use timeouts or
  heartbeats.

**Usual wrong or shallow answers:**
- "Zero means no data right now, so try again." This is the classic bug: a loop that spins at full CPU on a
  closed connection.
- "Zero is an error."

**Push with:**
1. "The peer's machine loses power. What does your blocked recv see?" (Nothing. It stays blocked until a
   timeout or keepalive fires, or until you try to send.)
2. "Can you still send after recv has returned zero?" (Possibly. The peer may have closed only its sending
   direction. If it has closed completely, your send soon fails with a reset or broken-pipe error.)

## GRADING THIS BLOCK
- **Solid:** the five calls in order with what each does, the four-value identity of a connection, and zero
  as end of stream.
- **Shaky:** gets the order mostly right but thinks accept allocates a port or that zero means "try again".
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
