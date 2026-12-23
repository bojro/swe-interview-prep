# INTERVIEWER KEY: One request, end to end (systems block, networking)

Sealed. Read privately before a quiz that includes `request-end-to-end`. Level: core. The interviewer's
question here is deliberately open. Grade the network steps and their order; time spent on keyboards or page
rendering earns nothing in this track.

## QUESTION 1
> You type a URL and press enter. Name the steps, in order, between that and the first byte of the response
> arriving.

**A strong answer at this level contains:**
- The URL is split into scheme, host, port and path.
- DNS: the host name is turned into an IP address, from a local cache or by asking a resolver.
- TCP: a three-way handshake to that address, on port 443 for HTTPS.
- TLS: a handshake on top of the TCP connection that agrees encryption keys, in which the server proves its
  identity with a certificate the client checks.
- HTTP: the client sends the request (method, path, headers) over the encrypted connection. The server,
  often behind a load balancer, handles it and sends back a status line, headers and body.

**Usual wrong or shallow answers:**
- Leaving out DNS or TLS, or putting TLS before TCP.
- "The browser connects to the URL."
- Minutes on keyboard interrupts or rendering and nothing on the network.

**Push with:**
1. "Which of these steps is skipped or shortened on a second request to the same site?" (The DNS answer is
   cached, and if the connection is kept open there is no new TCP or TLS handshake.)
2. Choose the step where the answer was thinnest and ask the first question from that block's key: the
   handshake from `tcp-connection-lifecycle`, or question 3 below for DNS.

## QUESTION 2
> Count the network round trips before the first byte of an HTTPS response arrives on a brand-new
> connection. Which of them does a reused connection skip?

**A strong answer at this level contains:**
- DNS lookup: one round trip to the resolver, if the answer is not already cached locally.
- TCP handshake: one round trip.
- TLS handshake: one round trip with TLS 1.3, two with TLS 1.2.
- The HTTP request and the first byte of the response: one.
- Four in total with TLS 1.3 and five with TLS 1.2. Accept either with the breakdown.
- Also correct, and a bonus: with HTTP/3 the QUIC handshake does the transport setup and the TLS 1.3 setup
  in one round trip, which gives three in total, and a resumed connection can send the request in its
  first flight.
- A reused connection skips DNS, TCP and TLS and needs one round trip.

**Usual wrong or shallow answers:**
- "One: the request and the response."
- Counting messages (three for the TCP handshake) when asked for round trips.
- Not knowing that TLS adds any.

**Push with:**
1. "The server is 100 ms away, there and back. How long until the first byte on a new connection, ignoring
   DNS and the server's own time?" (About 300 ms with TLS 1.3: three round trips. About 400 ms with TLS
   1.2.)
2. "What does that tell you about how a program should talk to a service it calls often?" (Keep connections
   open and reuse them.)

## QUESTION 3
> What does DNS do, and why is the answer usually faster the second time?

**A strong answer at this level contains:**
- DNS maps a name to records, mainly IP addresses.
- The client asks a resolver (run by the network provider, the company or a public service). If the resolver
  has no cached answer, it asks a root server, which points it to the servers for the top-level domain,
  which point it to the domain's own name servers, which give the answer.
- It is faster the second time because every level caches: the browser, the operating system and the
  resolver. Each record carries a time-to-live saying how long it may be kept.
- The consequence: a change takes up to the time-to-live to reach everyone.

**Usual wrong or shallow answers:**
- "DNS is one big table on a server."
- "My computer asks the root server."
- Not knowing that answers expire.

**Push with:**
1. "You change a server's IP address and some users still reach the old one an hour later. Why?" (Their
   resolvers or machines still hold the old record until its time-to-live runs out.)
2. "Why does DNS mostly use UDP?" (One small question and one small answer. A handshake would double the
   cost, and resending after a timeout is cheap.)

## GRADING THIS BLOCK
- **Solid:** DNS, TCP, TLS and HTTP in order with one true sentence about each, a round-trip count with its
  breakdown, and caching with a time-to-live.
- **Shaky:** has the steps but not what each is for, or cannot count the round trips.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
