// The optional design-interview track: distributed-system design and
// object-oriented (class) design, sized for interns and new graduates.
//
// Written from public sources only (interview-prep guides, candidate reports and
// published frameworks; see designSources at the bottom), not from first-hand
// interview experience. Where those sources disagree, the text says so.
//
// There are no solutions, reference designs or "what a good answer covers"
// lists in this file and there never should be. Those are sealed in
// keys/system-design/<problem-id>.md and are read only by the interviewer
// session (keys/interviewer/INTERVIEWER-DESIGN.md). `check` questions have no
// answers here on purpose: the user answers them aloud first.

// ---------- WHO GETS THESE ROUNDS ----------
export const designIntro =
  'Most intern and new-graduate loops at large software companies are coding and behavioral rounds with no design round at all. ' +
  'Some do include one: public reports describe an object-oriented (class) design round in some entry-level and intern loops, and a scaled-down distributed-system round at some companies and for some backend or infrastructure roles, usually 45 to 60 minutes. ' +
  'How often this happens could not be established from public sources, and it changes by company, team and year, so ask your recruiter what your loop contains before you spend time here. ' +
  'This track was written from public sources (interview-prep guides, candidate reports and published frameworks), not from first-hand interview experience.';

// ---------- THE 45-MINUTE DISTRIBUTED-SYSTEM ROUND ----------
// minutes: [low, high] for a 45-minute round. For a 35-minute round take about
// three quarters of each and do one deep dive, not two. Published frameworks
// agree on the order and disagree on the minutes, so treat these as a budget,
// not a script.
export const designSteps = [
  {
    id: 'requirements',
    title: 'Requirements',
    minutes: [4, 6],
    what: 'Ask who uses it and what they must be able to do, then say back the two or three features you will design for and the qualities that matter (how many users, how fast, what must never be lost).',
    mistake: 'Starting to draw before asking anything, or listing ten features and then designing for none of them properly.',
  },
  {
    id: 'estimate',
    title: 'Quick numbers',
    minutes: [2, 4],
    what: 'Turn the scale you were given into requests per second, storage per year and the read to write ratio, rounded hard.',
    mistake: 'Five minutes of arithmetic that changes no decision. Sources disagree on whether to estimate up front at all; do the quick version and come back when a choice needs a number.',
  },
  {
    id: 'interface',
    title: 'Data and interface',
    minutes: [5, 7],
    what: 'Name the main things the system stores and write the handful of requests it accepts, one for each feature you promised.',
    mistake: 'Writing a full schema with every column before there is a design, or an interface that does not cover one of the stated features.',
  },
  {
    id: 'high-level',
    title: 'High-level design',
    minutes: [10, 14],
    what: 'Draw the simplest set of components that serves every stated feature, then walk one request through it from the client to storage and back.',
    mistake: 'Adding caches, queues and shards before the simple version works, so that at minute 25 there is still no complete path for one request.',
  },
  {
    id: 'deep-dives',
    title: 'Deep dives',
    minutes: [10, 14],
    what: 'Take one or two parts where the simple design breaks (the scale target, a failure, a race) and improve them, saying what each change costs. At this level the interviewer often picks the part.',
    mistake: 'Naming a technology with no reason and no cost, or going quiet when the interviewer pushes on a choice.',
  },
  {
    id: 'wrap-up',
    title: 'Wrap-up',
    minutes: [2, 4],
    what: 'Say in a few sentences what you built, where it is weakest and what you would do next with more time.',
    mistake: 'Being cut off mid-sentence by the clock with no summary and no stated weak point.',
  },
];

// ---------- THE OBJECT-ORIENTED (CLASS) DESIGN ROUND ----------
// Same shape as designSteps, for the 'oo' problems. Minutes are for 45; the
// 35-minute problems take about three quarters of each.
export const designOoSteps = [
  {
    id: 'requirements',
    title: 'Requirements',
    minutes: [4, 6],
    what: 'Turn the one-line prompt into a short written list of what the system must do and what is out of scope, by asking.',
    mistake: 'Assuming the rules (sizes, limits, who the users are) and finding out at minute 20 that the interviewer meant something else.',
  },
  {
    id: 'entities',
    title: 'Entities and relationships',
    minutes: [3, 5],
    what: 'List the things that hold state or enforce a rule and how they relate: which contains which, and how many.',
    mistake: 'A class for every noun in the prompt, or a long detour into diagram notation.',
  },
  {
    id: 'classes',
    title: 'Class design',
    minutes: [10, 14],
    what: 'Give each class its fields and methods, and decide which class owns each rule so that no rule lives in two places.',
    mistake: 'One class that does everything, or design patterns added for requirements nobody stated.',
  },
  {
    id: 'methods',
    title: 'Key methods',
    minutes: [8, 12],
    what: 'Write the one or two methods that carry the real logic, in code or close to it, then trace one concrete case through them.',
    mistake: 'Writing getters and constructors and never reaching the method with the logic in it, or not tracing it and letting the interviewer find the bug.',
  },
  {
    id: 'changes',
    title: 'Changes',
    minutes: [6, 10],
    what: 'The interviewer changes a requirement. Say what changes in your design and what stays as it is, then make the change.',
    mistake: 'Starting over, or bolting on a special case with a flag where the design should have had a seam.',
  },
  {
    id: 'wrap-up',
    title: 'Wrap-up',
    minutes: [1, 3],
    what: 'Say which part of the design you trust least and what you would test first.',
    mistake: 'Stopping without naming a weakness.',
  },
];

// ---------- BUILDING BLOCKS ----------
// kind: 'system' (distributed-system rounds), 'oo' (class-design rounds) or
// 'both'. plain: what it is. use: when you reach for it. cost: the tradeoff.
// number: one figure worth remembering, or null. check: a question to answer
// aloud (no answer given). minutes: [low, high] to learn it.
// The figures are rough planning numbers, good to one significant figure.
export const designBlocks = [
  {
    id: 'estimation', kind: 'system', title: 'Back-of-envelope estimation',
    plain: 'Rough arithmetic that turns "a lot of users" into requests per second and gigabytes of storage. You round hard and keep one significant figure, because the point is to learn whether one machine is enough or a hundred are needed, not the exact number.',
    use: 'Early in the round, and only for the numbers that could change the design: request rate, storage per year and the read to write ratio.',
    cost: 'Time. Arithmetic that changes no decision is time not spent designing. Published advice disagrees on how much to do up front.',
    number: 'A day has 86,400 seconds, so 1 million requests a day is about 12 a second.',
    check: 'A service gets 50 million requests a day and stores 2 KB for each one. About how many requests a second is that, and how much storage in a year?',
    minutes: [30, 45],
  },
  {
    id: 'api-design', kind: 'system', title: 'API design',
    plain: 'The list of requests the outside world can make to your system and what each one returns. For most interview problems this is a few HTTP endpoints: a method (GET to read, POST to create), a path that names the thing, the input and the output.',
    use: 'Right after requirements, before drawing boxes. Each feature you promised should map to at least one endpoint; if one does not, you have missed something.',
    cost: 'An API is a promise. Once clients depend on it, changing it is expensive, so what you leave out (a list with no paging, trusting a user id the client sends) becomes a problem later.',
    number: null,
    check: 'For a service that lets users comment on articles, what endpoints would you offer, and how does a client fetch the two-thousandth comment without downloading the first 1,999?',
    minutes: [30, 45],
  },
  {
    id: 'load-balancing', kind: 'system', title: 'Load balancing and stateless servers',
    plain: 'A load balancer sits in front of several identical servers and hands each incoming request to one of them. It only works well if the servers are stateless, meaning any server can handle any request because nothing important lives in one server\'s memory.',
    use: 'As soon as one application server is not enough, or you want the service to survive one server dying.',
    cost: 'State has to move out of the servers into a shared store, and the load balancer is itself something that can fail, so it needs a standby.',
    number: 'As a rough planning figure, one ordinary application server handles hundreds to a few thousand simple requests a second.',
    check: 'A user logs in on server A and their next request lands on server B. What goes wrong, and what are two ways to fix it?',
    minutes: [20, 30],
  },
  {
    id: 'caching', kind: 'system', title: 'Caching',
    plain: 'Keeping a copy of data that is slow to fetch or compute in a faster place, usually memory, so repeated reads skip the slow path. The common pattern: look in the cache; on a miss, read the database and put the result in the cache with an expiry time.',
    use: 'When reads greatly outnumber writes and the same items are read again and again.',
    cost: 'The copy can be stale. You have to decide how stale is acceptable, what removes or updates an entry when the data changes, and what happens when the cache is empty or down and every read falls through to the database at once.',
    number: 'A network round trip inside one data center is about half a millisecond; a query that has to touch disk is often tens of times slower.',
    check: 'A user edits their profile and still sees the old one. Where could the stale copy be, and what are your options for fixing it?',
    minutes: [30, 45],
  },
  {
    id: 'sql-vs-nosql', kind: 'system', title: 'Relational and non-relational databases',
    plain: 'A relational (SQL) database stores rows in tables with fixed columns, lets you join tables, and can change several rows as one all-or-nothing transaction. Non-relational (NoSQL) stores give up some of that, typically joins and multi-row transactions, in return for spreading data over many machines more easily. Key-value, document and wide-column stores are the common kinds.',
    use: 'Relational is the sensible default: use it when the data has relationships and correctness across rows matters. Reach for a non-relational store when access is by one key, the data is very large, or the write rate is beyond one machine.',
    cost: 'With a relational database, growing past one machine is your problem. With a non-relational store, anything it does not support (joins, transactions, a new kind of query) becomes application code.',
    number: 'As a rough figure, one well-provisioned relational database server holds up to a few terabytes and serves thousands of simple queries a second.',
    check: 'You are storing orders, customers and payments. Which kind of database, and what would have to be true about the workload for you to pick the other kind?',
    minutes: [30, 45],
  },
  {
    id: 'indexes', kind: 'system', title: 'Indexes',
    plain: 'An index is a sorted side structure the database keeps so it can find rows by a column without reading the whole table, like the index at the back of a book. The primary key always has one; you add others for the columns you search or sort by.',
    use: 'Whenever a query filters or sorts by a column and the table is too big to scan.',
    cost: 'Every index must be updated on every write and takes space, so each one slows inserts a little. An index only helps queries that match its columns in order.',
    number: 'Finding one row among a billion takes about 30 comparisons with an index, and up to a billion row reads without one.',
    check: 'A messages table is queried as "the latest 50 messages in conversation X". What index makes that fast, and why does the order of columns in it matter?',
    minutes: [20, 30],
  },
  {
    id: 'replication', kind: 'system', title: 'Replication',
    plain: 'Keeping the same data on more than one machine. The usual arrangement is one leader that takes all writes and several followers that copy from it and can serve reads.',
    use: 'For two different reasons: so the data survives a machine dying, and so read traffic can be spread out.',
    cost: 'Followers lag behind the leader, so a read from a follower can miss a write that just happened. Waiting for followers before confirming a write closes that gap but makes writes slower, and can block them when a follower is down.',
    number: 'Three copies is the common default.',
    check: 'A user posts a comment, the page reloads, and the comment is missing. Explain how replication could cause this, and one way to prevent it.',
    minutes: [30, 45],
  },
  {
    id: 'partitioning', kind: 'system', title: 'Partitioning (sharding)',
    plain: 'Splitting one large dataset across several machines so each holds a part. A partition key decides where each record lives, most often by hashing the key.',
    use: 'When the data or the write rate no longer fits on one machine. Not before: replication and caching are cheaper and solve read load.',
    cost: 'Queries that need data from many partitions get slow and complicated, some keys are far busier than others, and adding machines means moving data.',
    number: 'Assigning by hash modulo N moves almost every key when N changes; consistent hashing moves only about 1/N of them.',
    check: 'You partition a posts table by user id. Which queries stay fast, which get hard, and what happens with a user who has fifty million followers?',
    minutes: [30, 45],
  },
  {
    id: 'consistency', kind: 'system', title: 'Consistency and availability',
    plain: 'With copies of data on several machines, you choose what a reader may see. Strong consistency means every read sees the latest confirmed write. Eventual consistency means copies may briefly disagree but converge. When machines cannot reach each other, a system has to either refuse some requests or serve data that may be stale.',
    use: 'State the choice for each piece of data. Money, inventory and bookings usually need strong consistency; feeds, counters and view counts usually do not.',
    cost: 'Strong consistency costs latency, and availability during failures. Eventual consistency costs you the odd stale or out-of-order read, which the product has to tolerate.',
    number: null,
    check: 'For a ticket-selling site, name one piece of data that must be strongly consistent and one that need not be, and say what goes wrong if you swap them.',
    minutes: [30, 45],
  },
  {
    id: 'message-queues', kind: 'system', title: 'Message queues',
    plain: 'A queue lets one part of the system hand work to another without waiting for it. A producer puts a message on the queue and returns; workers take messages off and process them at their own pace.',
    use: 'For work that is slow, comes in bursts, or depends on something outside your control: sending email, resizing images, fanning one event out to many places.',
    cost: 'The work is no longer done when the request returns, so the caller needs another way to learn the result. Most queues deliver at least once, so a message can arrive twice or out of order, and the worker must cope.',
    number: null,
    check: 'A worker takes a message, does the work, and crashes before telling the queue it finished. What happens next, and what must be true of the work for that to be safe?',
    minutes: [30, 45],
  },
  {
    id: 'object-storage-cdn', kind: 'system', title: 'Object storage and CDNs',
    plain: 'Object storage holds large files (images, video, uploads) by key, cheaply and durably, outside your database. A content delivery network (CDN) keeps copies of files on servers close to users around the world, so downloads do not travel to your data center.',
    use: 'Object storage for any file bigger than a few kilobytes: the database keeps only its location and details. A CDN for content that many users download and that rarely changes.',
    cost: 'The file and its database record are now two things that can disagree. A CDN copy is a cache: updating or removing content everywhere takes time or needs a new file name.',
    number: 'A round trip across an ocean is roughly 100 to 150 ms; to a nearby CDN server it is often a few tens of milliseconds.',
    check: 'A user uploads a 2 GB video. Why should the bytes not pass through your application servers, and how can the client upload it safely without them?',
    minutes: [20, 30],
  },
  {
    id: 'rate-limiting', kind: 'system', title: 'Rate limiting',
    plain: 'Capping how many requests one client may make in a period and rejecting the rest. Common methods are a counter per time window, or a token bucket that refills at a steady rate and lets short bursts through.',
    use: 'On any public endpoint, to protect the service from abuse, runaway scripts and one customer starving the others. Also when you call someone else\'s service that limits you.',
    cost: 'Some legitimate traffic gets rejected, the count has to be shared by every server, and the check adds a little time to every request.',
    number: 'HTTP status 429 means too many requests.',
    check: 'With a limit of 100 requests a minute counted in fixed one-minute windows, how could a client get nearly 200 requests through in a few seconds?',
    minutes: [20, 30],
  },
  {
    id: 'idempotency', kind: 'system', title: 'Idempotency',
    plain: 'An operation is idempotent if doing it twice has the same effect as doing it once. Networks fail in a way that leaves the sender unsure whether a request arrived, so senders retry, and the receiver must make retries harmless.',
    use: 'On anything that must not happen twice: payments, orders, sending a message, and any worker that reads from a queue.',
    cost: 'The receiver has to remember which requests it has already handled, usually by storing a unique id sent with each request, and has to check that record and do the work as one step.',
    number: null,
    check: 'A payment request times out and the client retries. How does the server make sure the customer is charged once, and where does the unique id come from?',
    minutes: [20, 30],
  },
  {
    id: 'realtime-connections', kind: 'system', title: 'Real-time connections',
    plain: 'Ordinary HTTP only lets the client ask and the server answer. To push something to a client the moment it happens, the client either asks again and again (polling), holds a request open until there is news (long polling), or keeps one two-way connection open (a WebSocket).',
    use: 'Chat, live locations, notifications inside an app: anything where waiting for the user to refresh is too slow.',
    cost: 'An open connection ties a user to one particular server, so servers are no longer interchangeable, and the system needs a way to find which server holds a given user\'s connection.',
    number: 'One server can hold tens of thousands of open connections, far more than the requests it can process in a second.',
    check: 'User A is connected to server 1 and user B to server 2. A sends B a message. How does it reach B?',
    minutes: [30, 45],
  },
  {
    id: 'concurrency', kind: 'both', title: 'Concurrent updates and locks',
    plain: 'When two requests read the same value and then both write it, one update can silently overwrite the other. The fixes are to make the check and the change a single step (an atomic operation or a transaction), or to hold a lock so only one request works on the item at a time.',
    use: 'Wherever two actors can want the same thing at once: the last seat, the last parking spot, one driver, a shared counter.',
    cost: 'Locks make requests wait, and can deadlock or be left held by a process that crashed. Atomic operations avoid that but only cover what the datastore offers.',
    number: null,
    check: 'Two people try to book the last seat at the same instant. Walk through how both could succeed, and one way to make sure only one does.',
    minutes: [30, 45],
  },
  {
    id: 'oo-modeling', kind: 'oo', title: 'Classes, interfaces and composition',
    plain: 'Object-oriented design splits a problem into classes, each holding some data and the rules about that data. An interface names what a kind of object can do without saying how. Composition means building a class out of other objects it holds; inheritance means making a class a special case of another.',
    use: 'In every class-design round. Start from the nouns that hold state or enforce a rule, give each rule exactly one owner, and add an interface only where behavior is known to vary.',
    cost: 'Every extra class and interface is something to explain and maintain. Deep inheritance trees are hard to change, and abstractions added for requirements nobody stated count against you.',
    number: null,
    check: 'A shop has several kinds of discount today and expects more. How would you arrange the code so that adding one does not mean editing the checkout logic, and when would that be more structure than the problem deserves?',
    minutes: [45, 60],
  },
  {
    id: 'state-machines', kind: 'both', title: 'State machines',
    plain: 'Some objects move through a fixed set of states, and what an action does depends on the current state: an order is placed, paid, shipped, delivered. A state machine writes down the states, the allowed moves between them, and what triggers each move.',
    use: 'When the same request should be accepted in one situation and refused in another, or when you find yourself adding true/false flags that can contradict each other.',
    cost: 'Listing every state and transition takes time, and a new state means revisiting each transition. A class per state is cleaner when there are many states and too much for three.',
    number: null,
    check: 'An order can be cancelled before it ships but not after. Where does that rule live in your code, and what happens when someone calls cancel on a delivered order?',
    minutes: [20, 30],
  },
];

// ---------- PROBLEMS ----------
// kind: 'system' or 'oo'. prompt: exactly what the interviewer says to open,
// and nothing more (the facts come out only when the candidate asks).
// level: 'core' = a new graduate could plausibly get it; 'stretch' = mostly
// asked of experienced candidates, here for practice at depth.
// difficulty: 1 to 5 for this audience. minutes: the timed length.
// totalMinutes: [low, high] including the debrief. needs: designBlocks ids.
// hardPart: where it gets hard, without the design.
// Listed in a sensible order to do them within each kind. Not presented as any
// one company's question; all are asked widely.
export const designProblems = [
  // distributed-system design
  {
    id: 'scale-web-app', kind: 'system', title: 'Grow a web app from one server',
    prompt: 'A web application runs on one server, with its database on the same machine. Walk me through how you would change the design as it grows from a thousand daily users to a million.',
    level: 'core', difficulty: 2, minutes: 35, totalMinutes: [55, 65],
    needs: ['estimation', 'load-balancing', 'caching', 'replication', 'object-storage-cdn', 'message-queues'],
    hardPart: 'saying what breaks first at each stage, and not reaching for machinery the numbers do not call for',
  },
  {
    id: 'url-shortener', kind: 'system', title: 'URL shortener',
    prompt: 'Design a URL shortening service: a user gives it a long URL and gets back a short link that redirects to the original.',
    level: 'core', difficulty: 2, minutes: 35, totalMinutes: [55, 65],
    needs: ['estimation', 'api-design', 'sql-vs-nosql', 'indexes', 'caching', 'partitioning'],
    hardPart: 'making short codes that never collide when more than one server hands them out',
  },
  {
    id: 'rate-limiter', kind: 'system', title: 'Rate limiter',
    prompt: 'Design a rate limiter for a public API: it should stop any one client from sending more than an allowed number of requests in a period of time.',
    level: 'core', difficulty: 3, minutes: 35, totalMinutes: [55, 65],
    needs: ['estimation', 'rate-limiting', 'caching', 'concurrency', 'consistency'],
    hardPart: 'keeping one correct count when many servers see the same client at once',
  },
  {
    id: 'notification-service', kind: 'system', title: 'Notification service',
    prompt: 'Design a notification service that other teams in the company call to send push notifications, emails and text messages to users.',
    level: 'core', difficulty: 3, minutes: 45, totalMinutes: [65, 75],
    needs: ['estimation', 'api-design', 'message-queues', 'idempotency', 'rate-limiting'],
    hardPart: 'not sending twice and not losing a message when an outside provider is slow or down',
  },
  {
    id: 'chat-app', kind: 'system', title: 'Chat service',
    prompt: 'Design a chat service where users can send text messages to each other one-to-one and see them arrive in real time.',
    level: 'core', difficulty: 4, minutes: 45, totalMinutes: [65, 75],
    needs: ['estimation', 'realtime-connections', 'sql-vs-nosql', 'partitioning', 'idempotency', 'message-queues'],
    hardPart: 'reaching a recipient who is connected to a different server, in order, without showing a message twice',
  },
  {
    id: 'key-value-store', kind: 'system', title: 'Key-value store',
    prompt: 'Design a key-value store service: clients put, get and delete values by key, and it must not lose data when a machine restarts.',
    level: 'core', difficulty: 4, minutes: 45, totalMinutes: [65, 75],
    needs: ['estimation', 'partitioning', 'replication', 'consistency'],
    hardPart: 'what "saved" means, and what a write costs once the data no longer fits on one machine',
  },
  {
    id: 'web-crawler', kind: 'system', title: 'Web crawler',
    prompt: 'Design a web crawler that starts from a list of seed URLs and downloads pages for a search index.',
    level: 'stretch', difficulty: 4, minutes: 45, totalMinutes: [65, 75],
    needs: ['estimation', 'message-queues', 'object-storage-cdn', 'idempotency', 'rate-limiting', 'partitioning'],
    hardPart: 'being polite to each site while many workers run, and never losing or repeating work',
  },
  {
    id: 'news-feed', kind: 'system', title: 'News feed',
    prompt: 'Design the home feed for a social network: users follow other users, post short text updates, and see a feed of recent posts from the people they follow.',
    level: 'stretch', difficulty: 4, minutes: 45, totalMinutes: [65, 75],
    needs: ['estimation', 'api-design', 'indexes', 'caching', 'message-queues', 'partitioning', 'consistency'],
    hardPart: 'the feed is read far more often than it is written, and a few accounts have millions of followers',
  },
  {
    id: 'file-storage', kind: 'system', title: 'File storage and sync',
    prompt: 'Design a file storage service like a cloud drive: users upload files from one device and can download them from any of their devices.',
    level: 'stretch', difficulty: 4, minutes: 45, totalMinutes: [65, 75],
    needs: ['estimation', 'api-design', 'object-storage-cdn', 'sql-vs-nosql', 'consistency', 'idempotency'],
    hardPart: 'large uploads over bad connections, and keeping the file list true to what was stored',
  },
  {
    id: 'ride-sharing', kind: 'system', title: 'Ride hailing',
    prompt: 'Design the backend for a ride-hailing app: a rider requests a ride from their location and is matched with a nearby driver.',
    level: 'stretch', difficulty: 5, minutes: 45, totalMinutes: [65, 75],
    needs: ['estimation', 'realtime-connections', 'indexes', 'concurrency', 'partitioning', 'state-machines'],
    hardPart: 'finding nearby drivers from locations that change every few seconds, and never giving one driver two rides',
  },
  // object-oriented (class) design
  {
    id: 'parking-lot', kind: 'oo', title: 'Parking lot',
    prompt: 'Design the classes for a parking lot system.',
    level: 'core', difficulty: 2, minutes: 35, totalMinutes: [55, 65],
    needs: ['oo-modeling', 'concurrency'],
    hardPart: 'the rule for which vehicle fits which spot, and two cars arriving for the last one',
  },
  {
    id: 'library-management', kind: 'oo', title: 'Library management',
    prompt: 'Design the classes for a library management system.',
    level: 'core', difficulty: 2, minutes: 35, totalMinutes: [55, 65],
    needs: ['oo-modeling'],
    hardPart: 'telling a title from a physical copy, and keeping the borrowing rules in one place',
  },
  {
    id: 'vending-machine', kind: 'oo', title: 'Vending machine',
    prompt: 'Design the classes for a vending machine.',
    level: 'core', difficulty: 3, minutes: 35, totalMinutes: [55, 65],
    needs: ['oo-modeling', 'state-machines'],
    hardPart: 'the same button doing different things depending on what has already happened',
  },
  {
    id: 'elevator', kind: 'oo', title: 'Elevator system',
    prompt: 'Design the classes for an elevator system in a building.',
    level: 'core', difficulty: 4, minutes: 45, totalMinutes: [65, 75],
    needs: ['oo-modeling', 'state-machines'],
    hardPart: 'deciding which request to serve next without leaving anyone waiting forever',
  },
];

// ---------- SOURCES ----------
// Public pages this track was synthesized from, read in December 2026. Most are
// interview-prep publishers with courses to sell and a few are single candidate
// reports, so treat frequency claims as weak evidence. Nothing is quoted.
export const designSources = [
  { title: 'Hello Interview: System Design in a Hurry, Introduction (what is assessed; entry-level usually has no design round)', url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction' },
  { title: 'Hello Interview: System Design in a Hurry, Delivery Framework (steps and minutes)', url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery' },
  { title: 'Hello Interview: The System Design Interview, What Is Expected at Each Level', url: 'https://www.hellointerview.com/blog/the-system-design-interview-what-is-expected-at-each-level' },
  { title: 'Hello Interview: Low-Level Design in a Hurry, Delivery Framework', url: 'https://www.hellointerview.com/learn/low-level-design/in-a-hurry/delivery' },
  { title: 'ByteByteGo: A Framework for the OOD Interview', url: 'https://bytebytego.com/courses/object-oriented-design-interview/a-framework-for-the-ood-interview' },
  { title: 'ByteByteGo: What Is an Object-Oriented Design Interview', url: 'https://bytebytego.com/courses/object-oriented-design-interview/what-is-an-object-oriented-design-interview' },
  { title: 'Aced (formerly Exponent): System Design Interview Rubric', url: 'https://www.aced.io/courses/software-engineering/system-design-interviews/system-design-interview-rubric' },
  { title: 'Aced (formerly Exponent): Amazon System Design Interview (junior loops lean to class design)', url: 'https://www.aced.io/blog/amazon-system-design-interview' },
  { title: 'interviewing.io: A Senior Engineer\'s Guide to the System Design Interview (who drives at junior level; common mistakes)', url: 'https://interviewing.io/guides/system-design-interview' },
  { title: 'AlgoMaster: System Design Interview Expectations by Level', url: 'https://algomaster.io/learn/system-design-interviews/expectations-by-level' },
  { title: 'SlateGit: System Design Interview Guide for Software Engineers (junior prompts and round length)', url: 'https://slategit.com/blog/system-design-interview-guide-software-engineers' },
  { title: 'Fahim ul Haq on DEV: System Design Interview, Junior vs Senior Engineers', url: 'https://dev.to/fahimulhaq/guide-to-ace-the-system-design-interview-junior-vs-senior-engineers-1den' },
  { title: 'Design Gurus: System Design Interview Questions (problems grouped by level)', url: 'https://www.designgurus.io/blog/system-design-interview-questions' },
  { title: 'Alex Xu: System Design Interview, as published on ByteByteGo (the framework chapter and the worked problems; about two thirds of the first volume was free to read when checked)', url: 'https://bytebytego.com/courses/system-design-interview' },
  { title: 'Hello Interview: Core Concepts, Key Technologies and Patterns (reading for the building blocks)', url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/core-concepts' },
  { title: 'donnemartin/system-design-primer (approach, problem lists, object-oriented problems)', url: 'https://github.com/donnemartin/system-design-primer' },
  { title: 'techinterview.org: Object-Oriented Design Interview Questions', url: 'https://www.techinterview.org/post/3233460514/object-oriented-design-interview-questions/' },
  { title: 'The Lazy Coder on DEV: Most Frequently Asked Low Level Design Interview Questions', url: 'https://dev.to/the_lazy_coder/most-frequently-asked-low-level-design-interview-questions-for-software-engineers-3p40' },
  { title: 'Simplify: Meta Software Engineer Interview Guide for New Grads (no dedicated design round)', url: 'https://simplify.jobs/blog/meta-new-grad-swe-interview' },
  { title: 'Blind: scheduled a system design interview as a new grad (2020 thread; class design more likely)', url: 'https://www.teamblind.com/post/i-got-scheduled-a-sys-design-interview-as-a-new-grad-what-could-i-expect-wvcacm3a' },
  { title: 'Blind: on-site systems design interview for a new grad (2023 thread)', url: 'https://www.teamblind.com/post/databricks-on-site-systems-design-interview-new-grad-wpdsktty' },
  { title: 'Interview Aid on DEV: a 2026 new-graduate backend loop that included a one-hour system design round', url: 'https://dev.to/interview-aid/hubspot-ng-backend-software-engineer-interview-experience-2026-oa-system-design-offer-timeline-4485' },
];

// ---------- WHERE THE ROUND STRUCTURE COMES FROM ----------
// The order and rough minutes of designSteps and designOoSteps follow the delivery
// frameworks these two publishers give away, which most other guides share. The wording
// here is the kit's own. Shown beside the steps so the user can read the originals.
export const designFrameworks = {
  system: [
    { label: 'Hello Interview: System Design in a Hurry, Delivery Framework', url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery' },
    { label: 'Alex Xu, System Design Interview: A Framework for System Design Interviews', url: 'https://bytebytego.com/courses/system-design-interview/a-framework-for-system-design-interviews' },
  ],
  oo: [
    { label: 'Hello Interview: Low-Level Design in a Hurry, Delivery Framework', url: 'https://www.hellointerview.com/learn/low-level-design/in-a-hurry/delivery' },
  ],
};

// ---------- READING FOR EACH BUILDING BLOCK ----------
// Keyed by designBlocks id. label, url, what (which part to read), minutes.
// Every page was opened in December 2026 and its full text was readable without an
// account. Hello Interview and ByteByteGo both sell a paid tier and move pages in and
// out of it, so a link here can become a preview. Pages that were paid when checked are
// left out (Hello Interview's Numbers to Know, Database Indexing and its pattern pages).
const HI = 'https://www.hellointerview.com/learn/system-design';
const HI_LLD = 'https://www.hellointerview.com/learn/low-level-design';
const XU = 'https://bytebytego.com/courses/system-design-interview';
const PRIMER = 'https://github.com/donnemartin/system-design-primer';
export const designReading = {
  estimation: [
    { label: 'Alex Xu, System Design Interview: Back-of-the-envelope Estimation', url: `${XU}/back-of-the-envelope-estimation`, what: 'The whole chapter: powers of two, the latency table, and one worked estimate of requests per second and storage.', minutes: 8 },
    { label: 'System Design Primer: appendix', url: `${PRIMER}#appendix`, what: 'The powers-of-two table and the latency numbers. Keep it open while you practise.', minutes: 5 },
  ],
  'api-design': [
    { label: 'Hello Interview: API Design', url: `${HI}/core-concepts/api-design`, what: 'The REST part of "API Types", then "Common API Patterns" as far as pagination. GraphQL and RPC are worth one read so you know the names.', minutes: 15 },
  ],
  'load-balancing': [
    { label: 'Alex Xu, System Design Interview: Scale from Zero to Millions of Users', url: `${XU}/scale-from-zero-to-millions-of-users`, what: 'From the start through "Load balancer", then "Stateless web tier": one server becoming many identical ones.', minutes: 10 },
    { label: 'Hello Interview: Networking Essentials', url: `${HI}/core-concepts/networking-essentials`, what: 'The "Load Balancing" section only.', minutes: 8 },
  ],
  caching: [
    { label: 'Hello Interview: Caching', url: `${HI}/core-concepts/caching`, what: '"Where to Cache", cache-aside under "Cache Architectures", the eviction policies, and "Common Caching Problems".', minutes: 17 },
  ],
  'sql-vs-nosql': [
    { label: 'Hello Interview: Data Modeling', url: `${HI}/core-concepts/data-modeling`, what: '"Database Model Options": relational, document and key-value. Wide-column and graph databases can be skimmed.', minutes: 10 },
    { label: 'Hello Interview: Key Technologies', url: `${HI}/in-a-hurry/key-technologies`, what: 'The "Core Database" section, which says when the choice matters in an interview and when it does not.', minutes: 6 },
  ],
  indexes: [
    { label: 'Use The Index, Luke: Anatomy of an SQL Index', url: 'https://use-the-index-luke.com/sql/anatomy', what: 'This page and the three short ones after it: the leaf nodes, the tree above them, and why an indexed query can still be slow.', minutes: 15 },
  ],
  replication: [
    { label: 'Alex Xu, System Design Interview: Scale from Zero to Millions of Users', url: `${XU}/scale-from-zero-to-millions-of-users`, what: 'The "Database replication" section: one database that takes writes, copies that take reads, and what happens when either fails.', minutes: 6 },
    { label: 'System Design Primer: master-slave and master-master replication', url: `${PRIMER}#master-slave-replication`, what: 'The two short sections and the list of disadvantages under them.', minutes: 5 },
  ],
  partitioning: [
    { label: 'Hello Interview: Sharding', url: `${HI}/core-concepts/sharding`, what: 'Through "Challenges of Sharding": choosing the key, the three strategies, hot spots and operations that cross shards.', minutes: 15 },
    { label: 'Hello Interview: Consistent Hashing', url: `${HI}/core-concepts/consistent-hashing`, what: 'The worked example: why hashing modulo the number of servers moves almost every key when a server is added.', minutes: 10 },
  ],
  consistency: [
    { label: 'Hello Interview: CAP Theorem', url: `${HI}/core-concepts/cap-theorem`, what: 'The whole page. The two lists of when to choose consistency and when to choose availability are the part you will use.', minutes: 9 },
  ],
  'message-queues': [
    { label: 'Hello Interview: Key Technologies', url: `${HI}/in-a-hurry/key-technologies`, what: 'The "Queue" and "Streams / Event Sourcing" sections.', minutes: 7 },
    { label: 'Alex Xu, System Design Interview: Scale from Zero to Millions of Users', url: `${XU}/scale-from-zero-to-millions-of-users`, what: 'The "Message queue" section, with its photo-processing example.', minutes: 3 },
  ],
  'object-storage-cdn': [
    { label: 'Hello Interview: Key Technologies', url: `${HI}/in-a-hurry/key-technologies`, what: 'The "Blob Storage" and "CDN" sections.', minutes: 6 },
  ],
  'rate-limiting': [
    { label: 'Stripe: Scaling your API with rate limiters', url: 'https://stripe.com/blog/rate-limiters', what: 'The whole post: four kinds of limiter a real API runs, and the token bucket.', minutes: 8 },
  ],
  idempotency: [
    { label: 'Stripe: Designing robust and predictable APIs with idempotency', url: 'https://stripe.com/blog/idempotency', what: 'The whole post: the three ways a request can fail, and how a key sent by the client makes a retry safe.', minutes: 10 },
  ],
  'realtime-connections': [
    { label: 'Hello Interview: Networking Essentials', url: `${HI}/core-concepts/networking-essentials`, what: 'The "Server-Sent Events" and "WebSockets" sections under "Application Layer Protocols".', minutes: 10 },
    { label: 'Hello Interview: System Design Interview Patterns', url: `${HI}/in-a-hurry/patterns`, what: 'The "Pushing Realtime Updates" section, a summary of the choices.', minutes: 3 },
  ],
  concurrency: [
    { label: 'Hello Interview: System Design Interview Patterns', url: `${HI}/in-a-hurry/patterns`, what: 'The "Dealing with Contention" section.', minutes: 3 },
    { label: 'Hello Interview: Key Technologies', url: `${HI}/in-a-hurry/key-technologies`, what: 'The "Distributed Lock" section.', minutes: 4 },
  ],
  'oo-modeling': [
    { label: 'Hello Interview: OOP Concepts', url: `${HI_LLD}/in-a-hurry/oop-concepts`, what: 'The whole page. "When Inheritance Breaks Down" is the part interviewers probe.', minutes: 10 },
    { label: 'Hello Interview: Design Principles', url: `${HI_LLD}/in-a-hurry/design-principles`, what: 'Separation of concerns, then single responsibility, open/closed and dependency inversion. The others can be skimmed.', minutes: 12 },
  ],
  'state-machines': [
    { label: 'Hello Interview: Design Patterns', url: `${HI_LLD}/in-a-hurry/patterns`, what: 'The "State Machine" section, and "Strategy" just above it.', minutes: 6 },
  ],
};

// ---------- A WRITE-UP TO COMPARE WITH, AFTER THE ROUND ----------
// Keyed by designProblems id. These are full worked answers by other people, so they are
// for after the round and the debrief, never before. They are written for experienced
// candidates and go further than a new-graduate round does. Free to read in full when
// checked in December 2026; rounds with no entry had no free write-up (Hello Interview's
// notification system, distributed cache and parking lot, and Alex Xu's notification
// system and Google Drive chapters, were paid).
export const designCompare = {
  'scale-web-app': [
    { label: 'Alex Xu: Scale from Zero to Millions of Users', url: `${XU}/scale-from-zero-to-millions-of-users` },
    { label: 'System Design Primer: scaling to millions of users', url: `${PRIMER}/blob/master/solutions/system_design/scaling_aws/README.md` },
  ],
  'url-shortener': [
    { label: 'Hello Interview: Bitly', url: `${HI}/problem-breakdowns/bitly` },
    { label: 'Alex Xu: Design a URL Shortener', url: `${XU}/design-a-url-shortener` },
  ],
  'rate-limiter': [
    { label: 'Hello Interview: Distributed Rate Limiter', url: `${HI}/problem-breakdowns/distributed-rate-limiter` },
    { label: 'Alex Xu: Design a Rate Limiter', url: `${XU}/design-a-rate-limiter` },
  ],
  'chat-app': [
    { label: 'Hello Interview: WhatsApp', url: `${HI}/problem-breakdowns/whatsapp` },
    { label: 'Alex Xu: Design a Chat System', url: `${XU}/design-a-chat-system` },
  ],
  'key-value-store': [
    { label: 'Alex Xu: Design a Key-value Store', url: `${XU}/design-a-key-value-store` },
  ],
  'web-crawler': [
    { label: 'Hello Interview: Web Crawler', url: `${HI}/problem-breakdowns/web-crawler` },
    { label: 'Alex Xu: Design a Web Crawler', url: `${XU}/design-a-web-crawler` },
  ],
  'news-feed': [
    { label: "Hello Interview: Facebook's News Feed", url: `${HI}/problem-breakdowns/fb-news-feed` },
    { label: 'Alex Xu: Design a News Feed System', url: `${XU}/design-a-news-feed-system` },
  ],
  'file-storage': [
    { label: 'Hello Interview: Dropbox', url: `${HI}/problem-breakdowns/dropbox` },
  ],
  'ride-sharing': [
    { label: 'Hello Interview: Uber', url: `${HI}/problem-breakdowns/uber` },
  ],
  'parking-lot': [
    { label: 'System Design Primer: parking lot', url: `${PRIMER}/blob/master/solutions/object_oriented_design/parking_lot/parking_lot.ipynb` },
  ],
  elevator: [
    { label: 'Hello Interview: Elevator', url: `${HI_LLD}/problem-breakdowns/elevator` },
  ],
};

