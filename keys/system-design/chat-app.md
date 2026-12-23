# INTERVIEWER KEY: chat service (system design, 45 min)

Sealed. Read privately before the round. Level: core, at the hard end. A "simple chat app" is on most
junior lists; what makes it hard is that connections tie users to servers.

## READ THIS OUT, THEN STOP TALKING
> Design a chat service where users can send text messages to each other one-to-one and see them arrive
> in real time.

## ANSWERS - only if asked
**How many users?** 10 million daily active users.
**How many messages?** About 20 sent per user per day.
**What is a message?** Text only, up to 1,000 characters. Assume about 200 bytes stored per message with
its details.
**Group chats?** Not in the first design. (You add them later as a change; see the deep dives.)
**How fast is "real time"?** Under one second when both people are online.
**If the recipient is offline?** They get the messages when they next open the app.
**How long are messages kept?** Forever. A user can scroll back on any device.
**Does order matter?** Both people must see a conversation in the same order.
**How many people are connected at once?** About 1 million at peak.
**Read receipts, typing indicators, online status?** Out of scope.
**Push notifications to a closed app?** Assume a notification service exists; say when you would call it.
**Clients?** A phone app and a web app.

## NUMBERS a reasonable estimate lands near
- Messages: 10 million x 20 = 200 million a day = about 2,300 a second on average. Peak at 3 times: about
  7,000 a second.
- Storage: 200 million x 200 bytes = 40 GB a day = about 15 TB a year. It grows forever, so it will not
  stay on one machine.
- Connections: 1 million open at peak. At 50,000 connections per server that is 20 connection servers.
  Any stated figure from 10,000 to 100,000 per server is acceptable; the count scales to match.

## WHAT A STRONG NEW-GRADUATE ANSWER COVERS, step by step
1. **Requirements:** send, receive in real time, receive after being offline, history, consistent order.
2. **Numbers:** about 2,300 messages a second, 40 GB a day, 1 million connections.
3. **Why ordinary request and response is not enough:** the server needs to push to the recipient. Names
   polling, long polling and a persistent two-way connection, and picks the persistent connection with a
   reason (latency and wasted requests).
4. **Interface:** over the connection: send message (conversation, client-generated id, text); receive
   message; acknowledge. Over HTTP: fetch history for a conversation before a given point, with a page size.
5. **Data:** messages keyed by conversation id and ordered within it by a server-assigned sequence or
   timestamp; conversations (id, the two users); users.
6. **High-level design:** clients hold a connection to one of several connection servers. A registry (a
   fast key-value store) records which server each online user is on. A message service stores messages.
7. **The send path, walked through:** A sends; the server writes the message to storage first; looks up
   B in the registry; forwards to B's connection server; that server pushes to B; A gets an acknowledgement.
8. **Offline:** if B is not in the registry, the message is already stored. When B connects, the client
   asks for everything after the last message it has.
9. **Order:** the server assigns the order per conversation. Client clocks are not trusted.
10. **Retries:** a client that does not get an acknowledgement resends with the same client-generated id,
    and the server ignores the repeat.
11. **Storage choice:** written constantly, read by conversation in order, grows without bound: partition
    by conversation id. A store built for that pattern or a partitioned relational database both pass
    with the reason given.

## DEEP DIVES - pick one or two
**Two servers.** "A is connected to server 1 and B to server 7. Draw exactly how the message gets from 1 to
7." Then: "Server 7 crashes. What does the registry say, what happens to a message sent to B in the next
ten seconds, and how does B recover?" (The registry entry is stale; the forward fails; the message is
stored anyway; B reconnects elsewhere and fetches what it missed.)

**Order and duplicates.** "A sends two messages quickly and they take different paths. Can B see them
reversed?" Then: "A's phone loses signal just after sending. It resends on reconnect. Does B see it twice?"
Then: "Who assigns the id used to detect the repeat, and who assigns the order?"

**Storage and history.** "Show me the query for 'the last 50 messages in this conversation' and why it is
fast." Then: "A user scrolls back a year. What does the client send to get the next page?" (The oldest
sequence it has, not a page number.)

**Change of requirements: group chats.** Say at about minute 30: "Now add group chats of up to 100 people."
Watch whether the conversation model already allows more than two members, and whether they see that one
send becomes up to 99 deliveries. (Store once, deliver to each online member; offline members fetch later.)

## MISTAKES JUNIORS USUALLY MAKE HERE
- Treating it as a web app with a database and never addressing how the server reaches the recipient.
- Drawing one "chat server" box and not noticing that sender and recipient may be on different machines.
- Delivering first and storing afterwards, so a crash loses the message.
- Ordering by the sender's clock.
- Keeping messages only until delivered, when history was a requirement.
- No answer for the offline recipient beyond "send a push notification".

## PASS vs STRONG PASS at this level
- **Pass:** persistent connections chosen with a reason, a registry or equivalent to route between servers,
  store-then-forward, offline catch-up, and a storage layout by conversation.
- **Strong pass:** also handles retry duplicates with a client id, explains server-assigned order, deals
  with a crashed connection server, and absorbs group chats without redrawing the design.

## DEBRIEF CHECKLIST
- [ ] asked about scale, offline delivery, history and order
- [ ] estimated message rate, storage and connection count
- [ ] compared polling with a persistent connection and chose
- [ ] interface for send, receive and history
- [ ] messages stored before delivery
- [ ] routing between connection servers explained
- [ ] offline recipient catches up from storage
- [ ] order assigned by the server
- [ ] retries made harmless with a client-generated id
- [ ] storage partitioned by conversation, with the query shown
- [ ] handled a connection server failing
- [ ] absorbed group chats (if injected)
