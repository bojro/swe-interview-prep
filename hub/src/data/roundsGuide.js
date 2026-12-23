// What to expect from a codebase round, how to play one, and where to learn the
// basics the rounds assume. Shown on the Codebase rounds page and read before
// the first round. Nothing here gives away a round: the keys stay sealed.

// True of every round, whatever the format.
export const roundBasics = [
  ['You are not expected to know the framework.', 'You get a repository you have never seen and a short brief. The interviewer wants to see you find your way in it. Saying "I have not used this, let me look at how it is set up" is a normal start.'],
  ['Read and run before you edit.', 'Spend the first ten minutes on the README, the folder layout, the tests and one run of the app. People who start typing in minute two usually fix the wrong thing.'],
  ['Say what you think and how you will check it.', 'Out loud, before each change: what you believe is happening, and the command or test that will show whether you are right. This is most of what gets graded.'],
  ['One small change, then run the tests.', 'A change you cannot check in under a minute is too big. If the result surprises you, stop and say so.'],
  ['Never edit a test to make it pass.', 'The tests are the specification. If one looks wrong, say why and ask.'],
  ['Finishing is not the bar.', 'Most rounds are sized so that a good candidate does not finish. Half the features, checked and explained, beats all of them unexplained.'],
  ['Keep five minutes for the account.', 'End by saying what works and what does not. If you know what you would do next, say that too. An honest account of a half-finished job scores better than silence.'],
];

// One entry per format in the kit. `ai` matches the policy labels on the page.
export const roundFormats = [
  {
    id: 'bugfix',
    title: 'Fix the bugs in a small service',
    ai: 'A limited assistant: it explains and points, and will not write the fix',
    minutes: 60,
    rounds: ['bugfix-repo'],
    what: 'A small web service with a test suite where several tests fail. Nobody watches; your final code and the questions you asked the assistant are what get reviewed.',
    hour: 'Run the suite and read the failing test names. Take the failures one at a time: read the test, follow the request to the code it reaches, fix the smallest thing, rerun. Leave the hardest for last.',
    play: [
      'Read the failing test before the code. It tells you the input and the answer that was expected.',
      'One failure can hide another. Rerun the whole suite after each fix, not only the test you were on.',
      'Ask the assistant where to look and what a line does. Asking it for the answer is wasted: it will not give it, and the question is logged.',
    ],
  },
  {
    id: 'api-repair',
    title: 'Repair an API with a coding agent',
    ai: 'A full coding agent, with an interviewer watching how you use it',
    minutes: 60,
    rounds: ['api-repair-1', 'api-repair-2'],
    what: 'You get a brief and a failing test suite, plus an agent that can edit the code for you. Part way through, new requirements arrive, written loosely on purpose.',
    hour: 'Read the brief and the failures yourself first. Give the agent one failure at a time with what you already know. Read each change before you keep it. When the new requirements land, ask what they mean before building anything.',
    play: [
      'You are graded on your instructions and your review, not on the agent\'s typing speed.',
      'Tell the agent what must not change. Unasked rewrites are the usual way a passing test breaks.',
      'Be ready to explain any line that stays. "The agent wrote it" is the answer that fails the round.',
    ],
  },
  {
    id: 'build',
    title: 'Build a small tool from a prompt',
    ai: 'Any use of an assistant is allowed',
    minutes: 75,
    rounds: ['build-from-prompt'],
    what: 'One paragraph describing a tool, with an acceptance checklist. You have seventy-five minutes, and the last few are a demo.',
    hour: 'Eight minutes to list the pieces in build order and decide what gets cut if time runs short. Build one piece at a time and run it. Stop adding at about minute fifty-five and check what you have. Demo down the checklist.',
    play: [
      'Ask for one piece at a time. A request for the whole tool returns code you have not read.',
      'Run each piece as soon as it exists, with an input you chose.',
      'A small tool that you have checked beats a large one that you have not.',
    ],
  },
  {
    id: 'webapp',
    title: 'Add features to a working web app, by hand',
    ai: 'No assistant. Documentation and search are allowed',
    minutes: 60,
    rounds: ['webapp-v1', 'webapp-v2', 'webapp-v3'],
    what: 'A small web app that works, with a database behind it. You explore it while an interviewer watches, then get a ticket with three features of rising difficulty.',
    hour: 'About twelve minutes to explore: the models, one page end to end, the tests. Then the ticket. Do the first feature completely, with a test, before starting the second.',
    play: [
      'Find one existing feature that resembles the one you were asked for, and copy its shape.',
      'Looking things up in the documentation is expected. Say what you are looking for.',
      'If you change the database tables, rebuild the database before you decide the code is wrong.',
    ],
  },
  {
    id: 'extend',
    title: 'Learn an unfamiliar program and extend it',
    ai: 'No assistant',
    minutes: 45,
    rounds: ['extend-1-timetable', 'extend-2-cache', 'extend-3-retry'],
    what: 'A program of about a hundred lines with one failing test. The interviewer gives four stages, one at a time: explain it, say why the test fails, fix it, then absorb a new requirement.',
    hour: 'Read the whole program before the failing test. State your guess for the failure before you edit anything. Make the smallest fix and prove it. For the new requirement, change the existing design before you think about replacing it.',
    play: [
      'A guess you state and then disprove counts in your favour. A fix with no stated guess does not.',
      'Run all the tests each time. The obvious fix often breaks a different one.',
      'Ask precise questions. The interviewer answers them, and asking is part of the grade.',
    ],
  },
];

// Where to learn what the rounds assume. Every link was checked when this was
// written. `for` lists the round formats (ids above) that need it.
export const roundReferences = [
  {
    title: 'Python you will lean on',
    items: [
      { label: 'The Python tutorial', url: 'https://docs.python.org/3/tutorial/', why: 'Chapters 4, 5 and 9 (control flow, data structures, classes) cover what every round uses.', time: 'two to three hours if Python is new', for: ['all'] },
      { label: 'Errors and exceptions', url: 'https://docs.python.org/3/tutorial/errors.html', why: 'How to read a traceback from the bottom up, which is how most bugs here are found.', time: 'twenty minutes', for: ['all'] },
      { label: 'Virtual environments', url: 'https://docs.python.org/3/tutorial/venv.html', why: 'Every round runs in its own environment. The tools primer walks through this by hand.', time: 'ten minutes', for: ['all'] },
      { label: 'The debugger, pdb', url: 'https://docs.python.org/3/library/pdb.html', why: 'Optional. A breakpoint() line and four commands replace a page of print statements.', time: 'twenty minutes', for: ['bugfix', 'webapp', 'extend'] },
    ],
  },
  {
    title: 'Tests',
    items: [
      { label: 'pytest: get started', url: 'https://docs.pytest.org/en/stable/getting-started.html', why: 'Running one test, reading a failure, and writing a test of your own.', time: 'thirty minutes', for: ['all'] },
    ],
  },
  {
    title: 'How the web works',
    items: [
      { label: 'An overview of HTTP (MDN)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview', why: 'Requests, responses, methods and headers. Read this before any round with an API.', time: 'thirty minutes', for: ['bugfix', 'api-repair', 'webapp'] },
      { label: 'HTTP status codes (MDN)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status', why: 'What 200, 201, 400, 404, 409 and 422 mean. Tests in these rounds assert on them.', time: 'reference', for: ['bugfix', 'api-repair', 'webapp'] },
    ],
  },
  {
    title: 'SQL and databases',
    items: [
      { label: 'SQLBolt', url: 'https://sqlbolt.com/', why: 'Short interactive lessons. Lessons 1 to 12 (queries, joins, aggregates) are enough to read what an ORM is doing.', time: 'about two hours', for: ['bugfix', 'api-repair', 'webapp'] },
      { label: 'Select Star SQL', url: 'https://selectstarsql.com/', why: 'A second pass on the same ground with a real dataset, if joins did not stick.', time: 'two hours', for: ['api-repair', 'webapp'] },
      { label: 'SQLite tutorial', url: 'https://www.sqlitetutorial.net/', why: 'Reference for the database every round here uses.', time: 'reference', for: ['bugfix', 'api-repair', 'webapp'] },
    ],
  },
  {
    title: 'Frameworks, by round',
    items: [
      { label: 'Django tutorial, part 1', url: 'https://docs.djangoproject.com/en/stable/intro/tutorial01/', why: 'For the bug-fix round. Parts 1 and 2 show where views, URLs and models live. The round has its own shorter primer too.', time: 'an hour', for: ['bugfix'] },
      { label: 'FastAPI: first steps', url: 'https://fastapi.tiangolo.com/tutorial/first-steps/', why: 'For the API-repair rounds. How a route, its parameters and its response fit together.', time: 'forty minutes', for: ['api-repair'] },
      { label: 'Flask quickstart', url: 'https://flask.palletsprojects.com/en/stable/quickstart/', why: 'For the web-app rounds. Routes, templates and requests.', time: 'forty minutes', for: ['webapp'] },
      { label: 'SQLAlchemy ORM quick start', url: 'https://docs.sqlalchemy.org/en/20/orm/quickstart.html', why: 'For API repair and the first web app. How a Python class becomes a table and a query.', time: 'forty minutes', for: ['api-repair', 'webapp'] },
      { label: 'Flask-SQLAlchemy quickstart', url: 'https://flask-sqlalchemy.readthedocs.io/en/stable/quickstart/', why: 'For the first web-app round.', time: 'twenty minutes', for: ['webapp'] },
      { label: 'Pony ORM: getting started', url: 'https://docs.ponyorm.org/firststeps.html', why: 'For the second web-app round only.', time: 'thirty minutes', for: ['webapp'] },
      { label: 'Peewee quickstart', url: 'https://docs.peewee-orm.com/en/latest/peewee/quickstart.html', why: 'For the third web-app round only.', time: 'thirty minutes', for: ['webapp'] },
    ],
  },
  {
    title: 'git',
    items: [
      { label: 'Pro Git: what is Git?', url: 'https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F', why: 'Chapters 1 and 2 are all the rounds need: status, diff, add, commit.', time: 'an hour', for: ['all'] },
    ],
  },
];
