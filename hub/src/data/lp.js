// The behavioral research layer, organized around Amazon's 16 Leadership
// Principles. Amazon scores answers against these explicitly; most other firms
// ask the same questions (ownership, conflict, failure, deadlines, learning)
// under other names, so the same stories carry every behavioral round.
//
// Sources: Amazon's official pages (linked, not copied), 2025-26
// candidate reports, and first-person accounts from former Bar Raisers. See
// lpSources at the bottom. Frequency labels are a synthesis for US
// software-intern loops.
//
// There are no stories in this file and there never should be. Stories live in
// my/stories.json and come only from the candidate's own telling.

// ---------- THE LOOP (US SDE Intern, 2025-26 cycle evidence) ----------
export const lpLoop = {
  stages: [
    { h: 'Apply (day one)', d: 'Rolling review through the academic year. Reqs post ~Aug-Sep; seats fill first-come. The OA is NOT auto-sent to everyone in recent cycles - many applicants sit in "under consideration" for weeks. Referrals do not skip anything; best case they nudge a stale application into screening.' },
    { h: 'OA (~2.5 h, HackerRank, proctored) - FORMAT CHANGED 2026', d: 'Per fall 2026 intern invites (Amazon\'s own prep page is stale): Coding Challenge 100 min = ONE traditional single-file question (~40 min, medium to medium-hard, 13-15 hidden tests, partial credit) + ONE Code Repository question (~60 min: small Django / Spring Boot / Node app with a runnable test suite and 3-6 seeded bugs; HackerRank\'s built-in AI assistant in guarded mode explains and localizes but will not write the fix; stack locks once chosen; every prompt is logged for the recruiter). Then Work Simulation ~45 min and Work Style Survey ~6 min. Webcam + screen recorded, photo-with-ID check, single monitor, full-screen IDE, Print Screen terminates the session.' },
    { h: 'Work Style Survey = LP filter', d: 'Now ~6 min (was 15) of forced-choice statement pairs with intensity, scored against the 16 LPs with consistency checks, and it CAN reject you regardless of coding - all-tests-green rejections are documented. Decide the persona before you start; strong-but-not-extreme; same self across reworded items.' },
    { h: 'Live interview (now standard)', d: 'Zero 2025-26 US intern offers found without at least one live round - the old OA-to-offer path is history. Format A: one 45-60 min round (~1 LC-medium + 2-3 LP questions + Q&A). Format B, growing in the 2026 cycle: two back-to-back 60-min rounds, each ~30 min behavioral + ~30 min coding. Some 2026 loops add a GenAI Fluency round (LLM/RAG judgment + still mostly DSA). One interviewer per round, sometimes a shadow; runs on Chime; resume walkthrough is a common opener.' },
    { h: 'Decision', d: 'Typically 5-10 business days after the interview; 2-day offers happen; waitlists are real (one report: 2 months). Offer deadlines ~1 week, extensions commonly granted on request. No inclination calls for interns - outcomes arrive as recruiter email.' },
  ],
  rules: [
    { h: 'Behavioral can outweigh coding', d: 'Repeated 2026-cycle reports: strong coding with weak LP answers fails the round. Each round budgets real time to LPs (~2 questions, up to ~25-30 min).' },
    { h: 'AI tools are banned in assessments', d: 'Since early 2025: candidates acknowledge no GenAI use during OA/interviews; interviewers are trained to spot teleprompter behavior; getting caught disqualifies. The OA runs proctored.' },
    { h: 'Cooldowns', d: 'Failing the OA blocks a retrigger for ~6 months. Interview rejection cooldown ~6 months (up to 12). One OA completion is reused across concurrent SDE intern reqs.' },
    { h: 'Eligibility', d: 'Intern postings carry a graduation window. Read it on the posting: you normally need at least one term left after the internship.' },
    { h: 'Timing is the edge', d: 'Sep-Nov is the heaviest screening window; the pipeline can run months. Apply the day the req posts, and sit the OA rested within the deadline window.' },
  ],
};

// ---------- THE SIXTEEN ----------
// simple: the principle in one or two plain sentences. good: what a good answer contains.
// theme: the plain subject this Leadership Principle is about (ids in questions.js), shown
// to the user ahead of the Leadership Principle's name. A question carries its own `theme`
// only where its subject differs from its Leadership Principle's.
// find: the one question Claude asks to look for a story when the user has none. It is
// built from `good` and never names an event.
// official: Amazon's published wording, verbatim, from LP_OFFICIAL_URL. The Behaviorals
// page shows it with a link to that page.
// plain: what it means at intern scope. freq: how often it is actually probed in
// US SDE-intern loops. questions: {q, hot (most-reported), also (dual-credit LP ids)}.
// Two questions that repeat another most-asked question are not marked hot, so the
// most-asked set holds each question once: the incomplete-information question is hot
// under Bias for Action only, and the Gen AI question is hot in behavioral.js only.
// probes: the follow-ups interviewers run on this LP. strong/weak: what separates
// a scoreable data point from noise. trap: the signature interviewer move.

export const LP_OFFICIAL_URL = 'https://www.amazon.jobs/content/en/our-workplace/leadership-principles';

export const lps = [
  {
    id: 'co', name: 'Customer Obsession', freq: 'high', theme: 'user',
    official: 'Leaders start with the customer and work backwards. They work vigorously to earn and keep customer trust. Although leaders pay attention to competitors, they obsess over customers.',
    simple: "Know who uses what you build and what they need. Start from that.",
    good: "It names the actual user and how you learned what they needed. The result is something that got better for that person.",
    find: "Has there been a time you found out what the people using your work needed, and changed it for them?",
    plain: 'Work backwards from the person who actually uses the thing. At intern scope "customer" is flexible - app users, the team consuming your pipeline output, students in your club - but YOU must know exactly who it was and what they needed, not recite the word.',
    howProbed: 'Above-and-beyond and difficult-customer stories; also graded silently inside every other answer ("who was this for?"). Amazon manager guidance names it a top-3 tested LP.',
    questions: [
      { q: 'Tell me about a time you went above and beyond for a customer.', hot: true, also: ['own', 'std'] },
      { q: 'Who was your most difficult customer? How did you handle them?', hot: true, also: ['trust'] },
      { q: 'Tell me about a time you did not meet customer expectations.', hot: false, also: ['deliver', 'trust'], theme: 'mistake' },
      { q: 'Tell me about a time you used customer feedback to change how you worked.', hot: false, also: ['learn'] },
      { q: 'Tell me about a time a customer wanted one thing but you believed they needed something else.', hot: false, also: ['backbone', 'right'], theme: 'conflict' },
      { q: 'How do you figure out what a customer actually needs?', hot: false, also: [] },
    ],
    probes: ['Who was the END customer?', 'How did you know that is what they wanted?', 'What feedback did you get afterward?', 'What would have happened if you had only optimized for the metric?'],
    strong: 'Names a specific person or group, what they needed, how you found out, and what changed for them - with a number.',
    weak: 'Says "customer obsession" without being able to name the customer; describes an internal convenience as customer value.',
    trap: 'The signature question of a former Bar Raiser: "But who was the end customer?" - candidates who obsessed over a stakeholder instead of the user get caught here.',
  },
  {
    id: 'own', name: 'Ownership', freq: 'high', theme: 'init',
    official: "Leaders are owners. They think long term and don't sacrifice long-term value for short-term results. They act on behalf of the entire company, beyond just their own team. They never say 'that's not my job.'",
    simple: "Treat the whole outcome as yours. If something is broken and it is not your job, you fix it or make sure it gets fixed.",
    good: "The problem was not yours and nobody handed it to you. You fixed it anyway, all the way through.",
    find: "Has there been a problem that was not yours, that nobody handed to you, and that you fixed anyway?",
    plain: 'You act like the outcome is yours even when the task is not. Saw a problem outside your lane and fixed it; thought past the deadline to what happens after you leave. Engineering loops weight this LP extra.',
    howProbed: 'Outside-your-scope and took-initiative stories. Interviewers check whether you waited for permission and what happened long-term.',
    questions: [
      { q: 'Tell me about a time you took on something outside your area of responsibility.', hot: true, also: ['bfa', 'learn'] },
      { q: 'Tell me about a time you went above and beyond what was asked.', hot: true, also: ['co', 'deliver'] },
      { q: 'Have you taken initiative in a project and made it work?', hot: true, also: ['bfa'] },
      { q: 'Tell me about a project that happened primarily because of your efforts. What was your role and the outcome?', hot: false, also: ['deliver'] },
      { q: 'Tell me about a time you saw a peer struggling and stepped in to help.', hot: false, also: ['hire', 'ebe'], theme: 'people' },
      { q: 'Tell me about a time you made a short-term sacrifice for a long-term gain.', hot: false, also: [] },
      { q: 'Tell me about a time your responsibilities were unclear and you had to work through ambiguity.', hot: false, also: ['bfa'], theme: 'judge' },
    ],
    probes: ['Why did you feel it was YOUR job?', 'Did you wait for approval?', 'What was the long-term outcome?', 'What happened to it after you left?'],
    strong: 'Acted despite constraints; can articulate why it mattered beyond the assignment; knows what happened afterward.',
    weak: 'Anything that smells of "that was not my job" or deflecting scope; initiative that ends the moment the task did.',
    trap: '"Did your teammates help?" - tests whether the ownership claim survives attribution. Know exactly which part was yours.',
  },
  {
    id: 'inv', name: 'Invent and Simplify', freq: 'medium', theme: 'depth',
    official: "Leaders expect and require innovation and invention from their teams and always find ways to simplify. They are externally aware, look for new ideas from everywhere, and are not limited by 'not invented here.' As we do new things, we accept that we may be misunderstood for long periods of time.",
    simple: "Look for a simpler or newer way to do something instead of accepting how it has always been done.",
    good: "Everyone else was working around the problem. Your answer shows the simpler way you found and what it saved.",
    find: "Has there been something everyone else worked around, where you found a simpler way?",
    plain: 'The simplest thing that works, and the judgment to remove instead of add. Invention at intern scope is "found a materially better way", not "patented something."',
    howProbed: 'Simple-solution-to-complex-problem stories, plus the hypothetical form: "how would you improve X?" followed by relentless "what else?"',
    questions: [
      { q: 'Tell me about a time you found a simple solution to a complex problem.', hot: true, also: ['deep', 'big'] },
      { q: 'Tell me about a time you simplified or improved a complex process.', hot: false, also: ['std'] },
      { q: 'Tell me about a time you solved a problem in an innovative way.', hot: false, also: [] },
      { q: 'Tell me about a time you tried to simplify something and failed.', hot: false, also: ['trust', 'learn'], theme: 'mistake' },
      { q: 'Tell me about a time you challenged the conventional approach and found a better one.', hot: false, also: ['backbone'], theme: 'conflict' },
      { q: 'If you owned [a product you use], how would you improve it?', hot: false, also: ['big', 'co'] },
    ],
    probes: ['What alternatives did you consider?', 'What did you remove entirely?', 'Why was the simple version sufficient?', 'What else? ... Anything else?'],
    strong: 'Names the complexity, the insight that collapsed it, and what got deleted. Under "what else?" keeps generating ideas.',
    weak: 'One idea, then "that is it" - stopping after two suggestions fails the LP even if they were good.',
    trap: 'The repeated "What else?" - it is very rare that the right answer is "nope, that is everything." Keep a stream coming.',
  },
  {
    id: 'right', name: 'Are Right, A Lot', freq: 'medium', theme: 'judge',
    official: 'Leaders are right a lot. They have strong judgment and good instincts. They seek diverse perspectives and work to disconfirm their beliefs.',
    simple: "Have good judgment. That includes listening to people who disagree and changing your mind when the evidence says to.",
    good: "A decision you made without full information and how you reasoned, or a time you were wrong and changed course.",
    find: "Has there been a time you were wrong about something and changed course?",
    plain: 'Good judgment PROVEN by how you formed it: you sought disconfirming evidence and other perspectives, not confidence. Being wrong gracefully counts for this LP too.',
    howProbed: 'Rarely announced by name; rides inside incomplete-information and decision questions shared with Bias for Action, plus "tell me about a time you were wrong."',
    questions: [
      { q: 'Tell me about a time you had to make a decision with incomplete information.', hot: false, also: ['bfa'] },
      { q: 'Tell me about a time you were wrong.', hot: true, also: ['trust', 'learn'], theme: 'mistake' },
      { q: 'Tell me about a time you sought out different perspectives before making a decision.', hot: false, also: ['trust'] },
      { q: 'Tell me about a decision you made on data that turned out to be wrong.', hot: false, also: ['deep'] },
      { q: 'Tell me about a time you used judgment to call something without proof.', hot: false, also: ['bfa'] },
    ],
    probes: ['How did you KNOW you were right?', 'What would have changed your mind?', 'How did you validate it afterward?', 'Sure - but how did you know the other person was wrong?'],
    strong: 'Shows the mechanism of judgment: what data, what disconfirmation you attempted, what you would have accepted as proof you were wrong.',
    weak: 'Justifying correctness by seniority, confidence, or outcome luck; never having been wrong.',
    trap: 'A former Bar Raiser, word for word: "But how did you know SHE was wrong?" - tests disconfirmation, not conviction.',
  },
  {
    id: 'learn', name: 'Learn and Be Curious', freq: 'high', theme: 'learn',
    official: 'Leaders are never done learning and always seek to improve themselves. They are curious about new possibilities and act to explore them.',
    simple: "Keep learning. Pick up what you do not know quickly, and dig further than the task requires because you want to understand it.",
    good: "How you learned something fast, and the thing you built or fixed with it afterwards.",
    find: "Has there been something you had to learn fast, and then built or fixed something with?",
    plain: 'Learning velocity - the intern superpower. Picked something up fast because the task demanded it, and can show the method: what resources, how long, how you knew you had it.',
    howProbed: 'Learned-quickly stories; "something interesting you learned recently"; and the new 2025-26 staple: "tell me about a time you used Gen AI."',
    questions: [
      { q: 'Tell me about a time you had to learn something new quickly to get a task done.', hot: true, also: ['deliver'] },
      { q: 'Tell me something interesting you have learned recently.', hot: true, also: [] },
      { q: 'Tell me about a time you used Gen AI.', hot: false, also: ['inv'] },
      { q: 'Tell me about a time you were thrown into a project you had no experience in.', hot: false, also: ['own', 'bfa'] },
      { q: 'Tell me about a failure that changed how you work.', hot: false, also: ['trust', 'own'], theme: 'mistake' },
      { q: 'How do you stay up to date? What are you learning right now?', hot: false, also: [] },
    ],
    probes: ['How long did it take you?', 'What resources did you use?', 'How did you apply it?', 'What are you learning right now?'],
    strong: 'Concrete learning loop: the gap, the method, the time it took, the thing it let you ship. Has a live current answer for "what now?"',
    weak: 'Generic "I love learning"; no current example on tap; learning that never got applied.',
    trap: 'The present-tense follow-up. A candidate who cannot name what they are learning THIS month undermines the whole story.',
  },
  {
    id: 'hire', name: 'Hire and Develop the Best', freq: 'rare', theme: 'people',
    official: 'Leaders raise the performance bar with every hire and promotion. They recognize exceptional talent, and willingly move them throughout the organization. Leaders develop leaders and take seriously their role in coaching others. We work on behalf of our people to invent mechanisms for development like Career Choice.',
    simple: "Make the people around you better by teaching them and telling them the truth about their work.",
    good: "One person you helped improve, and what they could do afterward that they could not do before.",
    find: "Is there one person you helped get better at something, who could then do what they could not do before?",
    plain: 'A manager LP - interviewing.io is blunt: SWEs largely do not get asked this. The intern-plausible form is mentoring and teaching. One good mentoring story covers it and dual-credits to Ownership and Earn Trust.',
    howProbed: 'Only as mentoring/teaching proxies, if at all.',
    questions: [
      { q: 'Tell me about a time you mentored or coached someone.', hot: false, also: ['ebe', 'trust'] },
      { q: 'Tell me about a time you helped a teammate improve after a mistake.', hot: false, also: ['own', 'trust'] },
      { q: 'Tell me about a time you gave someone difficult feedback.', hot: false, also: ['trust', 'backbone'], theme: 'conflict' },
    ],
    probes: ['What did you specifically do versus them?', 'How did they perform afterward?', 'How did you tailor your approach to that person?'],
    strong: 'Shows investment in someone else’s growth with a visible after-state.',
    weak: 'Claiming credit for the mentee’s work; "I helped people" without a person.',
    trap: 'The follow-through question - "what did they go on to do?" A mentoring story with no epilogue is half a story.',
  },
  {
    id: 'std', name: 'Insist on the Highest Standards', freq: 'medium', theme: 'depth',
    official: 'Leaders have relentlessly high standards - many people may think these standards are unreasonably high. Leaders are continually raising the bar and drive their teams to deliver high quality products, services, and processes. Leaders ensure that defects do not get sent down the line and that problems are fixed so they stay fixed.',
    simple: "Do not settle for good enough. Hold your work to a high bar, and fix problems so they stay fixed.",
    good: "The work passed for everyone else. Explain why it did not pass for you and what you changed.",
    find: "Has there been work that was good enough for everyone else and not good enough for you?",
    plain: 'You noticed quality nobody asked you to notice, and fixed root causes so the problem stayed fixed. The tension with Bias for Action (when is good enough good enough?) is probed deliberately.',
    howProbed: 'Dissatisfied-with-quality and would-not-compromise stories; also the tough-feedback question rides here.',
    questions: [
      { q: 'Tell me about a time you were dissatisfied with the quality of something and improved it.', hot: true, also: ['inv'] },
      { q: 'Tell me about a time you would not compromise when others felt something was good enough.', hot: true, also: ['backbone'], theme: 'conflict' },
      { q: 'Tell me about a time you improved something that was already getting good feedback.', hot: false, also: [] },
      { q: 'Tell me about a tough piece of feedback you received and what you did with it.', hot: false, also: ['trust', 'learn'], theme: 'mistake' },
      { q: 'Tell me about a time you could not meet your own standards.', hot: false, also: ['trust'], theme: 'mistake' },
    ],
    probes: ['How did you decide where the bar was?', 'Did you fix the root cause or the symptom?', 'What did holding the line cost?', 'Where is the line between high standards and shipping?'],
    strong: 'Standard is calibrated, not maximal: knows WHY the bar sat there, fixed the class of defect, can name the tradeoff.',
    weak: 'Perfectionism cosplay - polishing without judgment about what deserved polish; or a "standard" that was really a preference.',
    trap: 'The deliberate collision with Bias for Action: "so when IS good enough good enough?" Have a principled answer, not a shrug.',
  },
  {
    id: 'big', name: 'Think Big', freq: 'low', theme: 'depth',
    official: 'Thinking small is a self-fulfilling prophecy. Leaders create and communicate a bold direction that inspires results. They think differently and look around corners for ways to serve customers.',
    simple: "Aim past the small, safe version. Propose the bolder idea and explain why it is worth doing.",
    good: "A goal bigger than the one you were given. Say how far you got; partial is fine.",
    find: "Has there been a time you aimed past what you were asked for?",
    plain: 'Saw a bigger opportunity than the task in front of you and acted on the bigger frame. Intern stories rarely have the scale, so interviewers substitute risk/vision phrasings or skip it - one story is enough.',
    howProbed: 'Proudest-achievement and beyond-the-scope phrasings; calculated-risk questions often credit here alongside Bias for Action.',
    questions: [
      { q: 'Tell me about your proudest professional achievement.', hot: true, also: ['deliver'] },
      { q: 'Tell me about a time you went far beyond the scope of a project and delivered.', hot: false, also: ['own'] },
      { q: 'Tell me about a time you were working toward a goal and saw a much bigger opportunity.', hot: false, also: ['inv'] },
      { q: 'Tell me about a radical approach you proposed.', hot: false, also: ['inv', 'backbone'] },
      { q: 'Tell me about a time you had to sell an idea to people above you.', hot: false, also: ['backbone', 'trust'], theme: 'conflict' },
    ],
    probes: ['What was the total impact?', 'Why did you not go further?', 'What would the 10x version look like?', 'Anything bigger?'],
    strong: 'Frames the small task inside the larger opportunity and shows you acted on the larger frame.',
    weak: 'Restating the assignment as if scope were vision; first idea is also the last.',
    trap: 'Like Invent and Simplify, the "what else - bigger?" chain. First ideas must be followed by bolder ones.',
  },
  {
    id: 'bfa', name: 'Bias for Action', freq: 'high', theme: 'judge',
    official: 'Speed matters in business. Many decisions and actions are reversible and do not need extensive study. We value calculated risk taking.',
    simple: "Move quickly. Most decisions can be undone, so take a sensible risk instead of waiting for perfect information.",
    good: "You acted without waiting for full information. Include the risk you weighed first.",
    find: "Has there been a time you acted before you had all the information, after weighing what could go wrong?",
    plain: 'Moved without full information because the decision was reversible and waiting cost more. The word "calculated" is the whole game: know what you risked, how you bounded it, and why speed won.',
    howProbed: 'Incomplete-information and calculated-risk questions - the canonical dual-credit with Are Right, A Lot. Inaction in any story reads as lack of ownership.',
    questions: [
      { q: 'Tell me about a time you had to make a decision with incomplete information.', hot: true, also: ['right'] },
      { q: 'Give me an example of a calculated risk you took where speed was critical.', hot: true, also: ['big'] },
      { q: 'Tell me about a time you saw a problem and just fixed it rather than waiting.', hot: false, also: ['own'], theme: 'init' },
      { q: 'Tell me about a time you needed information from someone unresponsive. What did you do?', hot: false, also: ['trust'], theme: 'people' },
      { q: 'Tell me about a time you had to ship faster than you were comfortable with.', hot: false, also: ['std', 'deliver'], theme: 'deliver' },
      { q: 'Tell me about a decision you made without consulting your manager.', hot: false, also: ['own'], theme: 'init' },
    ],
    probes: ['Was the decision reversible - did that factor in?', 'How did you mitigate the risk?', 'Why not gather more data first?', 'Should you have waited?'],
    strong: 'Names the reversibility calculus explicitly: what was at stake, what bounded the downside, when you would have stopped.',
    weak: 'Recklessness dressed as speed, or its opposite - "I escalated and waited." Both fail.',
    trap: '"Did you try [the obvious action]?" - a story where you waited for permission converts into an Ownership ding on the spot.',
  },
  {
    id: 'frug', name: 'Frugality', freq: 'rare', theme: 'deliver',
    official: 'Accomplish more with less. Constraints breed resourcefulness, self-sufficiency, and invention. There are no extra points for growing headcount, budget size, or fixed expense.',
    simple: "Do more with less. A limit on time, money or people is a reason to be resourceful.",
    good: "A constraint you had, and the cheap or clever way you got the job done anyway.",
    find: "Has there been a time you were short of time, money or people and got it done anyway?",
    plain: 'Constraints as fuel. Near-absent from intern loops as a named question - a limited-time-or-resources story covers it and dual-credits everywhere.',
    howProbed: 'Limited-resources phrasings, if at all.',
    questions: [
      { q: 'Tell me about a time you had to work with limited time or resources.', hot: true, also: ['inv', 'deliver'] },
      { q: 'Tell me about a time you accomplished a lot with very little.', hot: false, also: [] },
      { q: 'Tell me about a time a constraint forced a better design.', hot: false, also: ['inv'] },
      { q: 'Describe a time you had to rely entirely on yourself to finish something.', hot: false, also: ['own'], theme: 'init' },
    ],
    probes: ['What did the constraint force you to invent?', 'What would you have done with unlimited resources - and why is the answer not "everything"?'],
    strong: 'The constraint made the solution BETTER, and you can say how.',
    weak: 'A rule from a former Bar Raiser: "things cost what they cost" is a fail; so is treating frugality as suffering rather than invention.',
    trap: 'The unlimited-resources hypothetical - the expected answer shows you would still choose constraint-shaped designs.',
  },
  {
    id: 'trust', name: 'Earn Trust', freq: 'high', theme: 'mistake',
    official: "Leaders listen attentively, speak candidly, and treat others respectfully. They are vocally self-critical, even when doing so is awkward or embarrassing. Leaders do not believe their or their team's body odor smells of perfume. They benchmark themselves and their teams against the best.",
    simple: "Be honest and treat people with respect. Admit your mistakes out loud, even when it is awkward.",
    good: "A mistake you owned up to, or a hard conversation you did not dodge, and how you put things right.",
    find: "Has there been a mistake of yours that you told people about yourself, and then put right?",
    plain: 'Vocal self-criticism is the tested behavior: name your own mistake first, plainly, before anyone else’s. This LP carries the failure/mistake/feedback questions that appear in most intern loops.',
    howProbed: 'Failure, mistake, and criticism questions; earn-trust-quickly for new teams. "I cannot think of a failure" is one of the hardest red flags in the book.',
    questions: [
      { q: 'Tell me about a time you made a serious mistake. / Tell me about a time you failed.', hot: true, also: ['learn', 'own'] },
      { q: 'Tell me about a time you received criticism of your work. How did you react?', hot: true, also: ['learn'] },
      { q: 'Tell me about a time you had to earn trust quickly with a new team.', hot: false, also: [], theme: 'people' },
      { q: 'Tell me about a time you could not meet a commitment to a teammate.', hot: false, also: ['deliver'], theme: 'deliver' },
      { q: 'Tell me about a time you had to tell someone a hard truth.', hot: false, also: ['backbone'], theme: 'conflict' },
      { q: 'Tell me about a time you needed cooperation from a resistant peer.', hot: false, also: ['backbone'], theme: 'conflict' },
    ],
    probes: ['What was YOUR fault in that - name it first.', 'How did the relationship change afterward?', 'What did you change so it would not recur?', 'How do you like to receive feedback?'],
    strong: 'Names their own causal role in the failure before anything else; the fix changed behavior, not just the artifact.',
    weak: 'Fake failures ("I work too hard"), blame routed outward, or a mistake with no consequence and no change.',
    trap: 'A rule from a former Bar Raiser: leaders self-identify failure before naming others’ - if your first sentence about a failure mentions someone else, you have already lost the point.',
  },
  {
    id: 'deep', name: 'Dive Deep', freq: 'medium', theme: 'depth',
    official: 'Leaders operate at all levels, stay connected to the details, audit frequently, and are skeptical when metrics and anecdote differ. No task is beneath them.',
    simple: "Know the details. Check the facts yourself, and dig in when the numbers and the story do not match.",
    good: "It looked fine on the surface. You checked anyway, and your answer names the real cause you found.",
    find: "Has there been something that looked fine until you checked it yourself?",
    plain: 'You can descend through your own work layer by layer until you hit ground truth. Often tested implicitly: the interviewer just keeps drilling into your resume project - the probe chain IS the LP test.',
    howProbed: 'Most-complex-problem and root-cause questions, plus silent testing via drill-down on whatever you brought up. Inability to go 2-3 levels deep on your own project is the standard intern fail mode.',
    questions: [
      { q: 'Tell me about the most complex problem you have worked on.', hot: true, also: ['deliver'] },
      { q: 'Give me an example of using data to make a decision.', hot: true, also: ['right'] },
      { q: 'Tell me about a time you had to dig through several layers to find the root cause.', hot: false, also: ['own'] },
      { q: 'Tell me about a specific metric you used to drive a change.', hot: false, also: ['deliver'] },
      { q: 'Tell me about a time the data said one thing and the anecdotes said another.', hot: false, also: ['right'] },
    ],
    probes: ['How exactly? Which bottleneck? What was one level below that?', 'Where did the data come from - did you verify it?', 'What did the post-mortem find?'],
    strong: 'Survives descent: every "how?" has a next answer, down to the mechanism. Skeptical of their own metrics.',
    weak: 'Runs out of layers on their own project after two questions; quotes numbers they cannot decompose.',
    trap: 'The interviewer keeps descending until you run out - the test is where the bottom is. Know your projects to the floor.',
  },
  {
    id: 'backbone', name: 'Have Backbone; Disagree and Commit', freq: 'high', theme: 'conflict',
    official: 'Leaders are obligated to respectfully challenge decisions when they disagree, even when doing so is uncomfortable or exhausting. Leaders have conviction and are tenacious. They do not compromise for the sake of social cohesion. Once a decision is determined, they commit wholly.',
    simple: "Say so when you disagree, with reasons, even when it is uncomfortable. Once the decision is made, back it fully.",
    good: "A disagreement with a teammate or someone senior. Give your argument, then how you backed the decision once it was made.",
    find: "Has there been a time you disagreed with a teammate or someone senior, said so, and then went with the decision that was made?",
    plain: 'Two halves, both tested: you challenged with data and respect, AND when you lost, you committed fully - no sandbagging, no "I told you so." The disagreement question is in virtually every reported loop.',
    howProbed: 'Arguably the single most-reported Amazon question family: disagreed-with-manager/teammate, plus the commit half as its own question.',
    questions: [
      { q: 'Tell me about a time you disagreed with your manager or a teammate on something important.', hot: true, also: ['trust', 'right'] },
      { q: 'Tell me about a time you committed to a group decision you disagreed with.', hot: true, also: ['trust'] },
      { q: 'Have you ever tried to convince someone to follow your approach?', hot: true, also: ['trust'] },
      { q: 'Tell me about a time your idea was rejected. What did you do?', hot: false, also: ['learn'] },
      { q: 'Tell me about an unpopular stance you took where you were the outlier.', hot: false, also: [] },
      { q: 'When do you go along with the group even if you disagree?', hot: false, also: [] },
    ],
    probes: ['What data did you bring to the disagreement?', 'How senior was the other person?', 'What did committing look like concretely after you lost?', 'Were you right in the end - and does it matter?'],
    strong: 'Disagreement waged with evidence and respect; commitment afterward is visible and specific; one line of real dialogue makes it land.',
    weak: 'Caving early to be agreeable; or the opposite tell - relitigating after the decision. Checking for "I told you so" is explicit.',
    trap: 'The commit half: interviewers specifically verify you did not quietly sandbag the decision you lost.',
  },
  {
    id: 'deliver', name: 'Deliver Results', freq: 'high', theme: 'deliver',
    official: 'Leaders focus on the key inputs for their business and deliver them with the right quality and in a timely fashion. Despite setbacks, they rise to the occasion and never settle.',
    simple: "Finish the things that matter, on time and done well, even when something goes wrong along the way.",
    good: "A goal and the obstacle that nearly stopped it. End on the result, with a number.",
    find: "Has there been a goal with a date on it, where something nearly stopped you and you finished anyway?",
    plain: 'Shipped, on time, at the right quality - and when the date was going to slip, you knew early, told the affected people, and cut the right scope. Engineering loops weight this LP extra.',
    howProbed: 'The missed-deadline question is the #1 most-reported Amazon behavioral question, period. Tight-deadline and hardest-project questions also live here.',
    questions: [
      { q: 'Tell me about a time you missed a deadline. What did you do?', hot: true, also: ['co', 'own', 'trust'] },
      { q: 'Tell me about a time you delivered under a tight deadline.', hot: true, also: ['bfa'] },
      { q: 'Describe the most challenging project you have worked on.', hot: true, also: ['deep'] },
      { q: 'Tell me about a time you had to juggle multiple priorities. How did you decide?', hot: false, also: ['bfa'] },
      { q: 'Tell me about a time you persevered through setbacks and delivered.', hot: false, also: [] },
      { q: 'Tell me about a time you had to leave something unfinished or cut scope to ship.', hot: false, also: ['frug', 'bfa'] },
      { q: 'Tell me about a time a teammate pulled back and you had to absorb their work.', hot: false, also: ['own'], theme: 'people' },
    ],
    probes: ['What metrics defined success?', 'When did you KNOW you would miss - and who did you tell?', 'What did you cut, and why was that the right cut?', 'How did you know your work was actually working?'],
    strong: 'Business outcome, not task output: the result mattered to someone, has a number, and the setback handling shows early communication.',
    weak: '"The project went well." Vague results are the single most common failure mode in the data.',
    trap: 'The miss-handling sequence: the tested behavior is when you flagged it and to whom - heroic silent catch-up is the wrong answer.',
  },
  {
    id: 'ebe', name: "Strive to be Earth's Best Employer", freq: 'rare', theme: 'people',
    official: "Leaders work every day to create a safer, more productive, higher performing, more diverse, and more just work environment. They lead with empathy, have fun at work, and make it easy for others to have fun. Leaders ask themselves: Are my fellow employees growing? Are they empowered? Are they ready for what's next? Leaders have a vision for and commitment to their employees' personal success, whether that be at Amazon or elsewhere.",
    simple: "Make the team a better and fairer place to work. Care whether the people around you are growing.",
    good: "Something you did that made working together better for other people.",
    find: "Have you done something that made working together better for the people around you?",
    plain: 'Added 2021, aimed at people-leaders. Near-zero intern reports. If it surfaces, it is a teammate-wellbeing or morale question - a support-a-teammate story covers it.',
    howProbed: 'Morale-under-stress and helping-a-struggling-teammate phrasings, rarely.',
    questions: [
      { q: 'Tell me about a time you helped maintain team morale during a stressful stretch.', hot: false, also: ['trust'] },
      { q: 'Tell me about a time you supported a struggling teammate.', hot: false, also: ['hire', 'own'] },
      { q: 'Tell me about a time you mediated a conflict between others.', hot: false, also: ['trust'], theme: 'conflict' },
    ],
    probes: ['How did you balance the deadline against the team’s health?', 'What did that person go on to do?'],
    strong: 'Genuine attention to a human, with a concrete action and after-state.',
    weak: 'Platitudes about culture with no person in them.',
    trap: 'None specific - the risk is being visibly unprepared for an LP you assumed would never come up.',
  },
  {
    id: 'ssbr', name: 'Success and Scale Bring Broad Responsibility', freq: 'rare', theme: 'judge',
    official: "We started in a garage, but we're not there anymore. We are big, we impact the world, and we are far from perfect. We must be humble and thoughtful about even the secondary effects of our actions. Our local communities, planet, and future generations need us to be better every day. We must begin each day with a determination to make better, do better, and be better for our customers, our employees, our partners, and the world at large. And we must end every day knowing we can do even more tomorrow. Leaders create more than they consume and always leave things better than how they found them.",
    simple: "Think about who else your work affects, beyond the immediate user, and do the right thing by them.",
    good: "A time you saw a wider effect of what you were building and changed it because of that.",
    find: "Has there been a time you saw that your work affected people beyond its users, and changed it because of that?",
    plain: 'Added 2021. Almost never a named intern question; occasionally surfaces as an ethics or second-order-effects probe. One left-it-better-than-I-found-it story covers it.',
    howProbed: 'Ethics-dilemma and broader-consequences phrasings, rarely; sometimes a hypothetical about growth versus harm.',
    questions: [
      { q: 'Describe an ethical dilemma you faced and how you handled it.', hot: false, also: ['trust', 'backbone'] },
      { q: 'Give an example of leaving a project or organization better than you found it.', hot: false, also: ['own'], theme: 'init' },
      { q: 'Tell me about a decision where you weighed consequences beyond your immediate goal.', hot: false, also: ['right'] },
    ],
    probes: ['Who else was affected by that decision?', 'What secondary effects did you consider?', 'Would you do it again at 10x the scale?'],
    strong: 'Sees second-order effects unprompted; a growth-question answer that raises the harm question itself.',
    weak: 'Pure metric-maximizing in a scenario that begged for a broader view.',
    trap: 'The hypothetical form ("how would you grow usage of Kids Tablets?") - the passing answer raises addiction and educational-value concerns, not just growth levers.',
  },
];

export const lpById = Object.fromEntries(lps.map((l) => [l.id, l]));

export const freqMeta = {
  high: { label: 'high', order: 0 },
  medium: { label: 'medium', order: 1 },
  low: { label: 'low', order: 2 },
  rare: { label: 'rare', order: 3 },
};

// the seven asked most: the plan has the user learn these and tell a story for each
export const coreLpIds = ['co', 'own', 'learn', 'bfa', 'trust', 'backbone', 'deliver'];

// ---------- MOST-REPORTED QUESTIONS OVERALL (ranked) ----------
export const lpTop = [
  { q: 'Tell me about a time you missed or struggled to meet a deadline.', lps: ['deliver', 'co', 'own', 'trust'], note: 'The #1 reported question. The tested behavior is when you knew and who you told, not the heroics.' },
  { q: 'Tell me about a time you disagreed with a teammate or manager.', lps: ['backbone', 'trust', 'right'], note: 'In virtually every loop. Needs data brought to the fight AND visible commitment after losing.' },
  { q: 'Tell me about a time you failed or made a mistake.', lps: ['trust', 'learn', 'own'], note: 'Name your own causal role first. "I cannot think of one" is a hard red flag.' },
  { q: 'Tell me about a time you took on something outside your responsibility.', lps: ['own', 'bfa', 'learn'], note: 'Verbatim in 2026 intern loops ("have you taken initiative and made it work?").' },
  { q: 'Tell me about a time you delivered under a tight deadline.', lps: ['deliver', 'bfa', 'std'], note: 'Expect the quality-tradeoff follow-up: what did you cut and why was that right?' },
  { q: 'Tell me about a decision made with incomplete information.', lps: ['bfa', 'right', 'deliver'], note: 'The canonical dual-credit question. Name the reversibility calculus.' },
  { q: 'Tell me about a time you learned something new quickly.', lps: ['learn', 'deliver', 'inv'], note: 'Intern staple. Have the method, the timebox, and what it let you ship.' },
  { q: 'Tell me about going above and beyond for a customer / a difficult customer.', lps: ['co', 'own', 'std'], note: 'Proxy customers (users, teammates, students) are accepted - but know exactly who yours was.' },
  { q: 'Tell me about your most challenging project.', lps: ['deliver', 'deep', 'inv'], note: 'Doubles as the resume walkthrough. Must survive multi-level drill-down.' },
  { q: 'Tell me about helping a struggling teammate / a team conflict.', lps: ['trust', 'hire', 'backbone', 'ebe'], note: 'The teammate-support story that covers three rare LPs at once.' },
  { q: 'Tell me about a time you took a calculated risk.', lps: ['bfa', 'big'], note: 'Rising phrasing. "Calculated" must be demonstrated, not asserted.' },
  { q: 'Tell me about a time you used Gen AI.', lps: ['learn', 'inv'], note: 'New 2025-26 intern staple. Own it confidently with judgment about limits.' },
  { q: 'Why Amazon?', lps: ['co'], note: 'Asked in nearly every loop. Screens for Customer Obsession vocabulary said like you mean it.' },
];

// universal follow-ups that hit EVERY story regardless of LP
export const universalProbes = [
  'What metrics? What data did you use?',
  'What was YOUR contribution versus the team’s? (interviewers cannot score "we")',
  'What would you do differently?',
  'Why not [the alternative you did not pick]?',
  'What was the root cause - and the level below that?',
  'What happened afterward / long term?',
  'Can you give me a DIFFERENT example? (tests bench depth)',
];

// ---------- HOW YOU ARE SCORED ----------
export const lpRubric = {
  mechanics: [
    { h: 'Interviewers are assigned 2-3 LPs each', d: 'Non-overlapping across the loop; they rarely tell you which. They ask a behavioral question and score your answer against THEIR assigned LPs - which is why dual-credit stories work: the same answer scores wherever it lands.' },
    { h: 'The unit of evaluation is the data point', d: 'A specific piece of evidence from your answer, written into near-verbatim notes and tagged to an LP ("showed Ownership when..."). Vague statements produce zero data points no matter how good they sounded.' },
    { h: 'Feedback is written BEFORE the debrief', d: 'Each interviewer submits notes, rating, and inclination independently, before hearing anyone else - a strong later round cannot retroactively fix a weak earlier one. Every round is its own exam.' },
    { h: 'The vote', d: 'Most-reported scale: Strongly Inclined / Inclined / Not Inclined / Strongly Not Inclined. Votes can change in the debrief when challenged with evidence. "Strongly Not Inclined" is reportedly reserved for ethics and attitude, not weak performance.' },
    { h: 'The bar', d: '"Better than 50% of current Amazon employees at the same role and level" - the INTERN level. Class projects, club work, and personal projects are fully valid evidence; scale of numbers does not matter, the behavior does. Stories do not need to be complex.' },
    { h: 'Bar Raisers', d: 'Reinstated for entry-level SDE loops in Aug 2024. Most US intern loops have no dedicated BR round, but LP-tagged written feedback and the debrief machinery run the same either way. If a BR round appears (some pipelines): ~20-25 min, why-Amazon plus ~3 LPs.' },
  ],
  probing: [
    { h: 'Peel the onion', d: 'Start broad, drill until ground truth or until you run out of layers. Every claim gets a request for a concrete example. This doubles as the fabrication detector: invented stories collapse by level three.' },
    { h: '"What else?" (repeated)', d: 'Tests idea-generation capacity. It is very rare that the right answer is "that is everything."' },
    { h: '"How did you know?"', d: 'Verifies the judgment was yours and data-driven - not luck, not someone else’s call.' },
    { h: '"What exactly did YOU do?"', d: 'Not style - paperwork. An interviewer literally cannot write a data point from "we." Say what you decided, built, or delegated.' },
    { h: 'The reframe', d: 'Verbatim from interviewer accounts: "I do not think you answered the question - tell me about a time when [reframed]." Not hostility; a second chance. Take it as one.' },
  ],
  redFlags: [
    'Blaming or trash-talking a boss, teammate, or professor - interviewers assume you will do it to them next.',
    'No nameable mistake or failure ("I cannot think of anything").',
    'Vague generalities that cannot survive drill-down ("we removed bottlenecks").',
    '"We" answers after being redirected to "I" - reads as inflation and scores as nothing.',
    'Stopping at one idea under "what else?" pressure.',
    '"I told you so" energy about decisions you lost.',
    'Cannot go deep on your own resume project - the standard intern fail.',
    'Purely money/prestige motivation; "I just need a job."',
  ],
  keyFacts: [
    'Preparation is NOT a red flag. Ex-Bar-Raiser, verbatim spirit: a candidate who understood the LPs well enough to prepare was exactly who they wanted. The failure mode is prep that collapses under probing - not prep.',
    'Amazon officially prescribes STAR, ~2-3 minute answers, "I" statements, and precise metrics. Action should be ~60% of airtime.',
    'Interviewers probe recency lightly at intern level - the real rule is "recent enough to survive drill-down."',
    'The signature debrief questions: "What does Amazon miss out on if we do not hire this person?" and "What makes you want to work with them?" - your stories should hand interviewers that sentence.',
  ],
};

// ---------- THE WORKSTYLES ASSESSMENT (the OA's silent half) ----------
export const lpWorkStyle = {
  format: [
    '~6 min inside the OA as of fall 2026 intern invites (was 15). Bipolar statement pairs: pick which is more like you AND intensity ("Most Like Me" vs "More Like Me" on each side - effectively a slider between the pair).',
    'Scored against the 16 LPs, with internal consistency checks: similar items recur reworded; contradictory patterns are flagged.',
    'It can reject you outright - multiple reports of all-coding-test-cases-green followed by rejection on "assessment results." Treat it as a real exam.',
  ],
  strategy: [
    'Answer as your best professional self calibrated to the LPs: data-driven, proactive ownership, long-term thinking, customer-first.',
    'Do NOT max every desirable trait - uniform "Most Like Me" on everything is the classic faking flag. Strong-but-not-extreme, consistently.',
    'Consistency beats optimization: the same underlying self across reworded items. Decide who you are (the LP-shaped version of actually-you) before starting, then answer from that one persona.',
    'Steady second-best beats erratic: consistently choosing the reasonable answer outperforms sometimes-perfect, sometimes-contradictory.',
    'Take it rested, in one sitting, right after the coding section - not at 2am after the two coding problems drained you.',
  ],
};

export const lpWorkSim = {
  caveat: 'BACK IN THE INTERN OA: fall 2026 intern invites list a ~45 min Work Simulation after the coding challenge (Amazon\'s university page still says full-time only - it is stale). Scored against an expert model: getting the clearly-best and clearly-worst actions right matters most.',
  format: [
    'Simulated SDE inbox: emails, chats, videos from a virtual team lead; ~5 modules, ~60 min. Dominant format: rate EACH proposed action independently on a 5-point effectiveness scale.',
  ],
  heuristics: [
    'Customer impact beats internal convenience, always.',
    'Gather data / ask a clarifying question before acting - but never choose pure inaction.',
    'Escalate and ask for help early rather than hide a problem (Earn Trust beats looking self-sufficient).',
    'Small reversible steps over big irreversible bets (validate with a proof of concept; never "ship it and see").',
    'Production outages and customer-impacting items first; delegate or defer the low-priority.',
    'In conflict scenarios: listen first, respond with data, align, then execute.',
  ],
};

// ---------- SOURCES ----------
export const lpSources = [
  { label: 'Amazon: Leadership Principles (the official wording)', url: 'https://www.amazon.jobs/content/en/our-workplace/leadership-principles' },
  { label: 'Amazon: university SDE OA - official intern composition', url: 'https://amazon.jobs/content/en/how-we-hire/university/sde-oa' },
  { label: 'Amazon: official OA practice test', url: 'https://hr.gs/TheAmazonCodingDemo' },
  { label: 'Amazon: official intern OA + interview prep course', url: 'https://d1fkqbr9gy4tb4.cloudfront.net/index.html#/' },
  { label: 'Amazon: official interview guide (STAR, metrics, "I" statements)', url: 'https://www.aboutamazon.com/news/workplace/amazon-interview-guide' },
  { label: 'scarletink.com - ex-Amazon Bar Raiser on LP interviews (highest-signal)', url: 'https://www.scarletink.com/interviewing-at-amazon-leadership-principles/' },
  { label: 'scarletink.com - three tales from a Bar Raiser (debrief mechanics)', url: 'https://www.scarletink.com/three-tales-from-an-amazon-bar-raiser/' },
  { label: 'Memoirs of an Amazon Bar Raiser (Carlos Arguelles)', url: 'https://medium.com/geekculture/memoirs-of-an-amazon-bar-raiser-718e36241310' },
  { label: 'dayone.careers - process mechanics (ex-Bar-Raiser-built)', url: 'https://www.dayone.careers/blog/amazon-interview-process/' },
  { label: 'interviewing.io - LP guide (interviewer LP assignment; SWE-relevant LPs)', url: 'https://interviewing.io/guides/amazon-leadership-principles' },
  { label: 'Exponent - 16-LP behavioral question bank', url: 'https://www.tryexponent.com/blog/how-to-nail-amazons-behavioral-interview-questions' },
  { label: 'Taro - US SDE intern loop report, Oct 2025 (accepted offer)', url: 'https://www.jointaro.com/interviews/companies/amazon/experiences/sde-intern-united-states-october-19-2025-accepted-offer-positive-5055a545/' },
];
