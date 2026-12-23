// General behavioral questions: the ones every company asks that are not tied
// to a single Leadership Principle. They join the LP questions in the Drill
// Room. `also` lists the Leadership Principles a good answer usually gives evidence for
// (ids from lp.js), so one story can be reused across companies.
//
// No model answers here on purpose. `listen` says what the interviewer is
// listening for; the answer has to be the candidate's own.
//
// theme: the plain subject of the question (ids in questions.js). A group has one,
// and a question carries its own only where it differs.
// answer: the key in my/answers.json where the user's own answer to this question is
// kept, for the questions that are answered about yourself and not with a story.
// Two questions that repeat a most-asked Leadership Principle question (a failure,
// critical feedback) are not marked hot, so the most-asked set holds each one once.

export const generalGroups = [
  {
    id: 'open', theme: 'about',
    title: 'Openers',
    blurb: 'Asked in the first two minutes of almost every round. These are the only answers worth rehearsing word for word.',
    questions: [
      { q: 'Tell me about yourself.', hot: true, also: [], answer: 'about', listen: 'Sixty to ninety seconds. Present (what you study and build), past (the one or two things that got you here), future (why this role). End on why you want this role.' },
      { q: 'Walk me through your resume.', hot: true, also: ['deep'], answer: 'resume', listen: 'Tell it as a story that is going somewhere. Each entry gets one sentence on what you did and one on what it taught you. Expect follow-up questions on whichever entry you sound proudest of.' },
      { q: 'Why software engineering?', hot: false, also: ['learn'], listen: 'Start from one moment or project. Say what you built and what about building it you want more of. "I like solving problems" is what everyone says.' },
      { q: 'Why this company?', hot: true, also: ['co'], answer: 'whyCompany', listen: 'Two specifics about the company that you could not say about its competitors, tied to something you have done. Shows you looked.' },
      { q: 'Why this role or team?', hot: false, also: [], answer: 'whyRole', listen: 'What the team works on, in your own words, and which part of your experience points at it.' },
      { q: 'What are you looking for in this role?', hot: false, also: ['learn'], listen: 'Real work with an owner you can learn from, and one skill you want to have a year from now. Leave perks out.' },
    ],
  },
  {
    id: 'projects', theme: 'depth',
    title: 'Projects and technical depth',
    blurb: 'The resume deep dive. The interviewer keeps asking "how?" until you run out of layers. Know your own work to the floor.',
    questions: [
      { q: 'Tell me about a project you are proud of.', hot: true, also: ['deliver', 'deep', 'own'], listen: 'Say what it does and who it was for, then spend most of the time on the hardest part and what YOU built. Give a result with a number. Expect "how did that work?" three times in a row.' },
      { q: 'What was the hardest bug you have had to fix?', hot: true, also: ['deep'], listen: 'Tell it in order: the symptom, your wrong guesses, how you narrowed it down, the root cause. Finish with what you changed so it could not come back.' },
      { q: 'Tell me about a technical decision you made and its tradeoffs.', hot: false, also: ['right', 'bfa'], theme: 'judge', listen: 'Name the options you considered and why you picked one. Then say what that choice cost you and whether you would make it again.' },
      { q: 'What would you do differently if you rebuilt that project?', hot: false, also: ['std', 'trust'], listen: 'A specific design change with a reason. "Nothing" and "everything" both fail.' },
      { q: 'Explain something technical you know well to someone who is not technical.', hot: false, also: ['inv'], listen: 'Pick one idea and one everyday comparison for it. Use no jargon, and check that the listener followed.' },
      { q: 'How have you used AI tools in your work, and where did they fall short?', hot: true, also: ['learn', 'right'], theme: 'learn', listen: 'A real task and how you checked the output. Include a time the tool was wrong and how you caught it. They are listening for judgment about its limits.' },
    ],
  },
  {
    id: 'team', theme: 'people',
    title: 'Working with people',
    blurb: 'Every one of these is asked to find out what you are like to work with when something goes wrong.',
    questions: [
      { q: 'Tell me about a time you worked on a team.', hot: false, also: ['trust', 'deliver'], listen: 'How the work was split and which part was yours. Add one moment of friction and what you did about it.' },
      { q: 'Tell me about a conflict with a teammate.', hot: true, also: ['backbone', 'trust'], theme: 'conflict', listen: 'Say what each side wanted and why, with nobody cast as the villain. Then what you said and how it was settled. Mention how the two of you got on afterward.' },
      { q: 'Tell me about a time a teammate was not doing their share.', hot: false, also: ['trust', 'own'], listen: 'You spoke to the person first and found out why before escalating. The work still got done.' },
      { q: 'Tell me about a time you received critical feedback.', hot: false, also: ['trust', 'learn'], theme: 'mistake', listen: 'State the feedback plainly and admit your first reaction. Then what you changed, with a recent example that shows the change stuck.' },
      { q: 'Tell me about a time you had to give someone difficult feedback.', hot: false, also: ['trust', 'std'], theme: 'conflict', listen: 'You gave it in private and kept it about the work. Say what happened next.' },
      { q: 'Tell me about a time you led without being in charge.', hot: false, also: ['own', 'bfa'], theme: 'init', listen: 'Nobody asked you to. Say what you noticed and what you organized, and whether anyone followed.' },
    ],
  },
  {
    id: 'self', theme: 'about',
    title: 'Self-knowledge',
    blurb: 'Tests whether you can talk about your own limits without flinching or performing.',
    questions: [
      { q: 'What is your greatest strength?', hot: false, also: [], answer: 'strength', listen: 'One strength, one piece of evidence. Pick the one the role needs.' },
      { q: 'What is your biggest weakness?', hot: true, also: ['trust'], answer: 'weakness', listen: 'A real one that has cost you something, and the specific thing you do about it now. A strength dressed up as a weakness is the answer they have heard a hundred times.' },
      { q: 'Tell me about a time you failed.', hot: false, also: ['trust', 'learn', 'own'], theme: 'mistake', listen: 'Name your own part first and what it cost. Then what you changed, with proof the change held.' },
      { q: 'Tell me about a time you were wrong.', hot: false, also: ['right', 'trust'], theme: 'mistake', listen: 'What you believed and what showed you otherwise. How fast you changed course is the part they score.' },
      { q: 'How do you prioritize when everything is due at once?', hot: false, also: ['deliver', 'bfa'], theme: 'deliver', listen: 'Use a real week. Give the rule you ranked things by, then what you dropped or renegotiated and who you told.' },
      { q: 'How do you handle stress or pressure?', hot: false, also: ['deliver'], theme: 'deliver', listen: 'A real instance, and the habit you rely on when it happens.' },
    ],
  },
  {
    id: 'close', theme: 'about',
    title: 'Closers',
    blurb: 'The last five minutes. Most candidates coast here, which is why it is cheap to stand out.',
    questions: [
      { q: 'Where do you see yourself in a few years?', hot: false, also: ['learn'], listen: 'Give a direction: the kind of problems you want to be trusted with. A job title is not an answer.' },
      { q: 'Why should we hire you?', hot: false, also: [], listen: 'Two things you have done that match what the role needs. Adjectives about yourself do not count as evidence.' },
      { q: 'What questions do you have for me?', hot: true, also: ['learn', 'co'], answer: 'questions', listen: 'Two or three real questions about the work. "No, I think you covered it" reads as no interest.' },
      { q: 'Is there anything else you would like us to know?', hot: false, also: [], listen: 'One thing you did not get to say that strengthens your case, in thirty seconds.' },
    ],
  },
];

// flat list for the Behaviorals page. qid is stable: gen:<group>:<index>
export const generalQuestions = generalGroups.flatMap((g) =>
  g.questions.map((qq, i) => ({
    ...qq, lp: 'gen', group: g.id, qid: `gen:${g.id}:${i}`, theme: qq.theme || g.theme,
    // openers and closers are answered about yourself, not with a story
    noStory: g.id === 'open' || g.id === 'close',
  })));

// The shape every answer should have, whoever is asking.
export const answerRules = [
  { h: 'One story, told as STAR', d: 'Situation and Task in two or three sentences. Action is the bulk, about 60 percent. Result last, with a number. Then stop talking.' },
  { h: 'Say "I"', d: 'Interviewers cannot score "we". Say what the team did in one clause, then what you did.' },
  { h: 'Two to three minutes', d: 'Shorter and there is nothing to score. Longer and the interviewer has stopped listening and loses time for follow-ups.' },
  { h: 'A number in every result', d: 'Any honest number works: hours saved, users, test pass rate, days early, grade. Small numbers are fine. Vague results are the most common way to fail.' },
  { h: 'Recent and yours', d: 'Use the last two years where you can. Class projects, clubs, jobs and personal projects all count. A story must survive five follow-up questions, so it has to be true.' },
  { h: 'Out loud, every time', d: 'An answer you have only thought through is not prepared. Speak it, time it, and listen for where you ramble.' },
];

// Questions worth asking at the end. Pick two or three that you actually want answered.
export const questionsToAsk = [
  'What would someone strong in this role have shipped after three months on your team?',
  'What is the hardest technical problem your team is working on right now?',
  'How is work reviewed here: what does a typical code review look like?',
  'What did the last new person on this team work on first, and what happened to it?',
  'What do new people usually find hardest in their first month?',
  'How do you decide what the team works on next?',
  'What do you wish you had known when you joined?',
  'How does the team use AI tools day to day, and where do you not trust them?',
];

// What the three grade buttons mean. One line each, so a self-grade says the same thing
// every time and Claude's grade in a chat sitting means what the button means.
export const gradeRules = [
  { h: 'Nailed', d: 'It answered the question that was asked, it was in the time range (two to three minutes for a story, about one for an opener), the result had a number, and it said "I".' },
  { h: 'Shaky', d: 'It answered the question, and one or two of those were missing: too short or too long, no number, or "we" where your part was needed.' },
  { h: 'Missed', d: 'It did not answer the question, there was no real example, it stopped inside thirty seconds, or all of length, a number and your own part were missing. A typed answer is timed by its word count, at about 150 words a minute, not by the stopwatch.' },
];

// When a question asks for a story you do not have. Shown beside the owed list.
export const noStoryRule = 'If you are asked for a story you do not have, say so in one sentence, tell the nearest thing that did happen, and say what you would do in that situation. Do not ask to skip the question, and do not make one up: a made-up story falls apart on the third follow-up.';

// The answers that are about you and are kept in my/answers.json, in the order the
// openers session asks for them. A `perCompany` one is asked once for each company. "Why
// this role" is asked once in general, and again for a company whose role is different.
export const openerSlots = [
  { key: 'about', label: 'Tell me about yourself', target: [60, 90] },
  { key: 'resume', label: 'Walk me through your resume', target: [90, 150] },
  { key: 'whyRole', label: 'Why this kind of role', target: [30, 60] },
  { key: 'weakness', label: 'Your biggest weakness', target: [45, 90] },
  { key: 'strength', label: 'Your greatest strength', target: [30, 60] },
  { key: 'questions', label: 'Your questions for the interviewer', list: true },
  { key: 'whyCompany', label: 'Why this company', perCompany: true, target: [30, 60] },
];
