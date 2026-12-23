# INTERVIEWER KEY: notification service (system design, 45 min)

Sealed. Read privately before the round. Level: core (one source files it under entry level, another under
mid level; the scale here is modest on purpose). The whole problem is queues, retries and duplicates.

## READ THIS OUT, THEN STOP TALKING
> Design a notification service that other teams in the company call to send push notifications, emails
> and text messages to users.

## ANSWERS - only if asked
**Who calls it?** Other internal services: login (one-time codes), orders (shipping updates), marketing
(campaigns).
**How many?** 10 million notifications a day: 5 million push, 4 million email, 1 million text.
**Is the load even?** No. A marketing campaign can push the rate to 10 times the average for an hour.
**Do we deliver to the phone ourselves?** No. Push goes through the phone platforms' push gateways, email
through an email provider, text through an SMS provider. You call their APIs.
**Are the providers reliable?** Mostly. They time out sometimes, go down now and then, and limit you. The
SMS provider accepts 100 messages a second.
**How fast?** A login code within about 5 seconds. A marketing message within minutes is fine.
**Can a user get the same notification twice?** It should be very rare. A second login code is confusing; a
second marketing email is embarrassing.
**Can one be lost?** No. If it was accepted, it must be sent or reported as failed.
**User preferences?** Users can opt out of each channel. Honor it.
**Do callers need to know what happened?** Yes: accepted, sent or failed, kept for 30 days.
**Templates, scheduling for later?** Out of scope.

## NUMBERS a reasonable estimate lands near
- 10 million a day / 86,400 = about 116 a second on average. Campaign peak at 10 times: about 1,200 a second.
- Text messages: 1 million a day = about 12 a second on average, about 116 a second at a 10 times peak.
  That is above the provider's 100 a second, so something has to hold the backlog.
- Status records: 10 million a day x 30 days = 300 million rows. At about 500 bytes each, 150 GB. One
  database handles it, with an index on the notification id.

## WHAT A STRONG NEW-GRADUATE ANSWER COVERS, step by step
1. **Requirements:** accept a request, deliver on the right channel, never lose an accepted one, almost
   never send twice, respect opt-outs, report status. Login codes are urgent; marketing is not.
2. **Numbers:** about 116 a second average, 1,200 peak; the SMS limit matters.
3. **Interface:** `POST /notifications` with the user, the channel, the content and a caller-supplied
   unique id; returns a notification id with status "accepted". `GET /notifications/{id}` returns status.
4. **Data:** notifications (id, user, channel, content, status, attempts, timestamps); user contact details
   and device tokens; preferences per user and channel.
5. **High-level design:** API servers validate, check preferences, write the record, and put a message on
   a queue. Workers take messages, call the provider, and update the status. The request returns as soon
   as the record and the queue message exist.
6. **Why a queue:** it absorbs the campaign spike, keeps a slow provider from blocking callers, and gives
   retry for free.
7. **A queue per channel**, each with its own workers, so an SMS outage does not stop email.
8. **Retries:** on a provider timeout or error, retry with growing delays, a limit on attempts, then mark
   failed and park the message for inspection.
9. **Duplicates:** the caller's unique id stops the same request being accepted twice. Queues deliver at
   least once, so a worker checks the notification's status before sending. Says plainly that a worker
   crashing after the provider accepted but before recording "sent" can still cause a rare double send.
10. **Priority:** login codes must not wait behind five million marketing messages: a separate
    high-priority queue, or separate worker pools.

## DEEP DIVES - pick one or two
**Duplicates.** "Show me every place the same notification could be sent twice." (Caller retries the API
call; queue redelivers; worker crashes between send and record; provider times out but did send.) Then:
"Which of those can you close completely, and which only narrow?" Then: "Does the provider accept a unique
id of its own? Would that help?"

**A provider goes down.** "The SMS provider returns errors for 20 minutes during a campaign. Walk me through
what your system does minute by minute." Then: "The queue has 100,000 messages when it comes back and the
provider takes 100 a second. How long to drain, and what about login codes sent in that time?" (About 17
minutes. A login code that old is useless: give messages an expiry, and keep urgent ones in their own queue.)

**Priority.** "Marketing queues 5 million emails at 9:00. At 9:01 someone asks for a login code by email.
When does it arrive in your design?" Then: "What exactly is separate: the queue, the workers, or both?"

**Status.** "The email provider tells you an hour later that the address bounced. How does that reach the
caller?" (A callback endpoint from the provider that updates the record; the caller polls or is notified.)

## MISTAKES JUNIORS USUALLY MAKE HERE
- Calling the provider inside the API request, with no queue.
- One queue for everything, so one slow channel or one campaign blocks the rest.
- "Exactly once" claimed with no mechanism.
- Retrying immediately and forever, which hammers a provider that is already struggling.
- Forgetting opt-outs.
- No record of status, so nothing can be reported or deduplicated.

## PASS vs STRONG PASS at this level
- **Pass:** API, a record written before queueing, per-channel workers, retries with a limit, a duplicate
  check keyed on an id, and a clear reason for the queue.
- **Strong pass:** also lists where duplicates can still arise and is honest about the one that cannot be
  closed, isolates urgent traffic unprompted, and uses the SMS limit in the reasoning.

## DEBRIEF CHECKLIST
- [ ] asked who calls it and what the channels are
- [ ] asked about duplicates, loss and urgency
- [ ] estimated average and peak rate
- [ ] endpoint takes a caller-supplied unique id
- [ ] record written before the request returns
- [ ] queue between API and providers, with reasons
- [ ] channels isolated from each other
- [ ] retries with backoff and a limit, failed state
- [ ] duplicate handling, and its limit stated honestly
- [ ] urgent messages kept apart from bulk
- [ ] preferences checked
- [ ] status readable by the caller
