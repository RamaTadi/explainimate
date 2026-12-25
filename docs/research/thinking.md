# Think Like a Candidate: research and curated priorities

## Review (2026-11-28, audience: 20–50 LPA)

- **Tier 1 is now 21**: demoted `think.fermi-estimate` and `think.first-principles` to Tier 2 (Fermi is mainly PM/consulting/DS; first-principles overlaps trade-offs and follow-ups and is not a drillable protocol). Added three: `think.tell-me-about-yourself` (promoted from Tier 2), `think.manage-nerves-and-reset` and `think.salary-negotiation-and-hr-round` (anxiety reduction and the Indian HR/offer stage).
- Tier 2 gains `think.machine-coding-round` (process only), plus the two demotions; `think.tell-me-about-yourself` leaves it. `think.questions-for-interviewer` is promoted from Tier 3 to Tier 2 (the entry stays in the Tier 3 list, tagged). Net Tier 2: 17.
- All [judgment] tags reviewed and marked confirmed/revised. Remaining [sourced] claims were not re-verified (no internet).
- **Facts**: the file has no formal "facts to verify" list. Checked claims: "Dean latency list dates from 2010; Colin Scott updated it in 2020": **Unverified (beyond confident knowledge — check primary docs)** (the list circulated from about 2009-2010 and Scott's interactive version has been revised since, exact year not confirmed). interviewing.io "100K interviews" and its finding that communication matters least: **Unverified**, treat as a vendor claim, do not quote numbers in lessons. "Feynman technique is not Feynman's own method": **Verified** (widely noted as a later label). Amazon recommends STAR and uses Bar Raisers: **Verified**. Pay-history disclosure rules in India: **Unverified**, avoid stating legal specifics.
- Note for the lessons: STAR time budgets (20/60/20) are the research's own heuristic, not an official rule.

> Method note: 18 web searches across interviewer write-ups, Blind, HN, interviewing.io, Tech Interview
> Handbook, Amazon's own pages, and case/PM prep sites. Page fetches (WebFetch) were blocked by the
> session network allowlist (interviewing.io, techinterviewhandbook.org, substack), and the shared search
> budget ran out after 18 queries. So the evidence comes from search-result excerpts, not full articles.
> Searches never surfaced Reddit threads directly. Each entry is labelled **[sourced]** (an excerpt backs it),
> **[mixed]** (sourced, but the ranking is my call) or **[judgment]** (expert opinion only).

## 1. Summary

- The failures interviewers cite most are not about knowledge. They are process failures: **jumping in
  before clarifying**, **going silent or speaking in half-thoughts**, **no trade-off discussion**, **reciting
  memorized templates** (case frameworks, system designs), and **vague behavioral stories with "we" and no numbers**.
- Important nuance from interviewing.io's 100K-interview analysis: the communication score is the *least*
  valuable of the scored skills. One point less on communication costs much less than one point more on
  code or problem-solving gains. So the content should teach communication as *making your problem-solving
  visible and steerable*, not as a separate performance skill. That is the app's core framing.
- Rubrics agree across companies. Coding is scored on problem-solving, coding, verification and communication.
  System design is scored on scoping, trade-offs, depth and taking feedback. Behavioral interviews test
  company values, with the story's scope checked against the target level and follow-ups going 3–4 levels deep.
- Highest leverage for SRS: short, repeatable **protocols**, drilled with many prompts. Examples: clarify
  checklist, stuck protocol, trade-off template, Fermi decomposition, story skeleton.
- Skip: memorized frameworks recited by name, "never say I don't know", fake-weakness scripts, and
  body-language and confidence tricks.

---

## 2. Tier 1: Must-have skills (21)

### 1. `think.clarify-before-solving`: Clarify an ambiguous problem before solving
- **Why [sourced]:** Douglas, who has run 600+ interviews on interviewing.io, lists "jumping into code too soon" as
  problem area #1 and "not asking clarifying questions" as #3. One interviewer said the only annoying thing is
  candidates who *don't* ask enough and code to wrong assumptions. Problems are often left ambiguous on purpose.
  Exponent's estimation rubric scores "fails to ask questions / rushes" as *very weak*. Google-rubric summaries
  ask "did you clarify before coding?"
- **Good vs. bad:** Bad: "Find duplicates" and the candidate starts typing a hash set. Good: in 60–90 s they ask
  about input size and type, sortedness, memory limits, the expected output, and empty or degenerate inputs.
  Then they restate the problem with one worked example, and the interviewer confirms.
- **Framework (useful):** *I-O-C-E-R*. **I**nputs (type, size, range), **O**utput (format, all results or
  any one), **C**onstraints (time, memory, mutability), **E**dge cases, **R**estate with an example. Cap it at
  about 5 questions. After that, state assumptions and move on.
- **Format:** Exercise drills. Give an underspecified prompt and the learner lists their questions; the model
  answer ranks which questions change the solution. Add one short animated walkthrough of the checklist.

### 2. `think.state-assumptions`: Make your assumptions explicit and checkable
- **Why [sourced]:** Rocketblocks, written by an ex-Google PM, says the main estimation failure is "too few
  assumptions, jumping to conclusions". Exponent says to be explicit about every assumption. Case and design
  interviewers can only correct assumptions they can hear.
- **Good vs. bad:** Bad: a hidden assumption that the input fits in memory, which is wrong at scale. Good: "I'll
  assume it fits in RAM. If not, I'd switch to external sort. Is that OK?"
- **Framework:** "Assume X, because Y. If not-X, then Z changes." Each assumption gets a reason and a stated
  consequence.
- **Format:** Exercise. Give a flawed answer and the learner spots the unstated assumptions.

### 3. `think.think-aloud-coding`: Think aloud usefully (not narration, not half-thoughts)
- **Why [sourced]:** interviewing.io's #2 problem area is "communicating half-thoughts". Google-rubric
  write-ups name "going silent in hard moments" as the common failure, because the interviewer cannot tell what
  you are doing. Several guides call thinking aloud "unnatural, a skill you must practice". Caveat
  [sourced]: interviewing.io's data shows communication matters less than problem-solving, so the aim is
  *visible reasoning*, not more words.
- **Good vs. bad:** Bad: "ok so i... hmm, wait, no... maybe a map... let me just..." Also bad: reading the
  code aloud token by token. Good: "I'm choosing a sliding window because the subarray must be contiguous
  and all values are positive. So growing the window only increases the sum. I'll write it, then trace
  [2,3,1]."
- **Framework:** Narrate **decisions and reasons, not keystrokes**. Say what you are trying, why, and what
  would make you abandon it. When you need to think silently, say so first: "Give me 30 s to think about the
  invariant."
- **Format:** Short animated walkthrough that contrasts the same solve with three narration styles. Back it
  with exercises: rewrite this transcript into useful think-aloud.

### 4. `think.baseline-then-optimize`: State a brute force, then improve it on purpose
- **Why [mixed → confirmed]:** Universal in interviewer advice. It gets a correct solution on the table, gives a reference
  complexity, and creates room for hints. My judgment: it is the single most effective way out of a blank page.
- **Good vs. bad:** Bad: spending 15 silent minutes looking for the optimal trick. Good: "Brute force is
  O(n²): check all pairs. The repeated work is the inner scan for a complement. A hash map makes that
  lookup O(1), so the total is O(n) time and O(n) space. Should I code that?"
- **Framework:** Brute force, then name the **bottleneck** (repeated work, sorting, search), then pick the tool
  that removes it (hash, sort plus two pointers, heap, precompute or prefix sums, DP memo), then state the new
  complexity. Ask before coding.
- **Format:** Exercises with model answers that show the bottleneck sentence explicitly.

### 5. `think.verify-your-own-code`: Test your own code before the interviewer does
- **Why [mixed]:** Verification and testing is a scored axis in most published rubric summaries
  (Tech Interview Handbook "coding signals"; Google's "code >80% of the way there"). Interviewers rate
  self-found bugs well above bugs they have to point out [judgment, widely reported; judgment → confirmed].
- **Good vs. bad:** Bad: "I think that works." Good: they trace a small normal case line by line with the
  variable values, then empty input, one element, duplicates, negatives and an off-by-one boundary. They fix
  the bug they find and say why it happened.
- **Framework:** Trace normal, then boundaries (0, 1, 2 elements), then special values (duplicates, negatives,
  max size), then re-check the complexity claim.
- **Format:** Exercise. Give buggy code and the learner finds the input that breaks it.

### 6. `think.recover-when-stuck`: A protocol for when you're stuck
- **Why [sourced]:** Silence when stuck is the most-cited Google-rubric failure. Being stuck is normal. Being
  stuck *invisibly* is what costs points.
- **Good vs. bad:** Bad: freezing, or switching randomly between approaches. Good: "I'm stuck on how to
  avoid recounting. Let me try a tiny example by hand... I notice I keep re-summing the same prefix, so a
  prefix sum might work."
- **Framework:** (1) Say where you are stuck in one sentence. (2) Shrink the input and solve it by hand.
  (3) Look for the repeated work or a pattern. (4) Relax one constraint (sorted? small range?). (5) Ask a
  targeted question, not "can I get a hint?"
- **Format:** Short animated walkthrough of the protocol, plus exercises with a "stuck transcript, what next?"

### 7. `think.use-hints-well`: Treat hints as information, not criticism
- **Why [sourced]:** One interviewer said a few small hints "won't reflect negatively". Google summaries say
  how you respond to hints is itself watched, and warn against treating a hint as criticism. Hello Interview:
  the weakest design candidates become defensive when given feedback.
- **Good vs. bad:** Bad: ignoring the hint and continuing, or over-apologizing. Good: "So you're suggesting the
  order doesn't matter. Then I can sort first, which gives two pointers." They incorporate it and say what it
  unlocked.
- **Format:** Exercise. Given an interviewer remark, what is the hint really pointing at?

### 8. `think.handle-i-dont-know`: Say "I don't know" well: bound the gap, then reason
- **Why [sourced]:** Interviewers on Blind, DEV and HN agree: confident wrong answers and BS are
  disqualifying, while an honest gap is often neutral or positive. One Blind poster got feedback that admitting
  what they didn't know *raised* their credibility. Dissent exists, though: a bare "I don't know" with no
  follow-up can cost points.
- **Good vs. bad:** Bad: bluffing a definition of a Bloom filter, or "no idea" and then silence. Good: "I haven't
  used Bloom filters. From the name and context I'd guess it's a probabilistic set membership structure. If it
  were me I'd want no false negatives, which suggests hashing into a bit array. Is that the direction?"
- **Framework:** **Admit, then adjacent, then reason, then label.** Admit the gap, say what adjacent thing you
  do know, reason toward an answer out loud, and label it as a guess. Offer how you would find out.
- **Format:** Exercise (many prompts on obscure topics). Add a short animated walkthrough contrasting bluff,
  bare "don't know" and the protocol.

### 9. `think.discuss-tradeoffs`: Discuss trade-offs instead of declaring answers
- **Why [sourced]:** Across system design write-ups, "no trade-off discussion" is called one of the clearest
  signals of a weak interview. So is "presenting one design as universally correct".
- **Good vs. bad:** Bad: "Use Kafka." Good: "Two options: a queue with at-least-once delivery, or direct writes.
  The queue buys durability and smooths bursts, but costs latency, ops burden and duplicate handling. At 1k
  writes/s direct writes are fine. I'd add the queue past ~50k/s or if consumers are slow. I'll start direct."
- **Framework:** **Options, then criteria, then the choice for *this* context, then what would change my
  mind.** The last part is what separates senior candidates.
- **Format:** Exercise. Many "X vs Y in context Z" prompts with model answers. This one is high-volume for SRS.

### 10. `think.scope-requirements`: Scope a design problem before drawing boxes
- **Why [sourced]:** "Design Twitter" followed by immediately drawing boxes is called the most common design
  mistake. A Blind thread flags working backward from a memorized design.
- **Good vs. bad:** Bad: a load balancer, cache and DB in the first minute. Good: they name 3 core features,
  explicitly put 2 out of scope, and give rough scale (DAU, read/write ratio), latency and consistency needs,
  then design.
- **Framework:** Functional requirements (the top 3), then non-functional ones (scale, latency, availability
  vs. consistency, durability), then explicit **non-goals**, then the scale estimate *only if it changes a
  decision*.
- **Format:** Exercise. Give a vague prompt and the learner writes the requirements list.

### 11. `think.estimate-to-decide`: Back-of-envelope math that drives a design decision
- **Why [sourced]:** Estimation in design interviews "isn't testing your math, it's helping you make
  design decisions". A stated tell of book-only knowledge is relying on outdated hardware numbers (the Dean
  list dates from 2010; Colin Scott updated it in 2020).
- **Good vs. bad:** Bad: five minutes of QPS arithmetic that never affects the design. Good: "100M DAU × 10 reads
  ≈ 1B/day ≈ 12k/s average, ~3x at peak, so ~35k/s. One Postgres primary won't serve that from disk.
  Read replicas or a cache are needed. The writes, at ~1k/s, are fine on one node."
- **Framework:** Units first. Round to powers of 10. 1 day ≈ 10⁵ s. Peak ≈ 2–3× average. End every number with
  "so…" (the decision it implies).
- **Format:** Exercise (numeric model answers). Add one animated walkthrough showing the number chain feeding a
  decision.

### 12. `think.star-story-structure`: Behavioral stories that score (STAR, done right)
- **Why [sourced]:** The most common STAR failure is vagueness: "I led a project" with no number. People spend
  ~70% on Situation and Task. Interviewers want *your* actions, so "we" instead of "I" hurts. One ex-Bar Raiser
  lists "not enough 'I' impact" as a rejection reason. Answers often miss reflection. Amazon officially
  recommends STAR.
- **Good vs. bad:** Bad: 2 minutes of company context, "we migrated the service", "it went well". Good: 20 s of
  context, then ~60% on **decisions they made and why**, including an alternative rejected. The result has a
  number ("p99 900→180 ms, on-call pages −70%"), plus one line on what they would do differently.
- **Framework:** STAR is fine, but use a **time budget** of S+T ≤ 20%, A ≈ 60%, R+Learning ≈ 20%. Use "I" for
  your decisions and "we" only for context. Quantify or say why you can't.
- **Format:** Exercise. Rewrite a weak story, and score a story against a rubric.

### 13. `think.story-bank`: Build a reusable story bank mapped to signals
- **Why [sourced]:** Rubrics use company values (Meta focus areas; Amazon LPs, 1–2 stories per LP per Amazon).
  Common dimensions are ownership, conflict, ambiguity, failure, influence, growth and collaboration.
- **Good vs. bad:** Bad: improvising stories live, or one story recycled for every question. Good: 6–8 deep
  stories, each tagged to 2–3 signals, so any prompt maps to one quickly.
- **Framework:** A matrix of stories × signals (ownership, conflict, ambiguity, failure, influence without
  authority, delivering under pressure, mentoring, a hard technical call). Two strong stories per row.
- **Format:** Exercise. Map this prompt to the signal being tested and the best story type.

### 14. `think.survive-follow-ups`: Hold depth under follow-up probing
- **Why [sourced]:** Bar Raisers "ask many more follow-ups" and go 3–4 levels deep. Vague, rehearsed answers
  "fall apart on follow-ups". Interviewers check authenticity this way.
- **Good vs. bad:** Bad: "Why that approach?" gets "it was the best practice." Good: "We had 2 weeks and
  one engineer who knew the old system. Rewriting was 6 weeks. I proposed strangling the 3 hottest endpoints
  first, and the data said they were 80% of traffic."
- **Framework:** For each story, pre-answer: Why you? What alternatives? What data? What did others think?
  What went wrong? What would you change?
- **Format:** Exercise. Generate and answer 3 levels of follow-ups for a story.

### 15. `think.failure-story`: Tell a real failure and what changed
- **Why [sourced]:** Interviewers want to see ownership, learning and recovery. Fake or humble-brag failures
  ("I worked too hard") are seen through.
- **Good vs. bad:** Bad: blaming others, or a failure with no stakes. Good: a real miss they own ("I shipped
  without a rollback plan; 40 min outage"), their part in it stated plainly, the fix, and the *systemic* change
  they made afterwards (a checklist, an alert).
- **Format:** Exercise with model answers. Add a rubric check for blame language.

### 16. `think.disagreement-story`: Disagreement and conflict resolved with data, not authority
- **Why [sourced]:** The typical senior probe is a technical disagreement with another senior engineer.
  The aim is resolution through data and empathy. Amazon's "Have Backbone; Disagree and Commit" appears in
  other companies' rubrics too.
- **Good vs. bad:** Bad: "I was right and they eventually saw it", or a story with no real conflict. Good: they
  state the other side's strongest argument, propose a test or data that could decide it, and say what they
  committed to when it went against them.
- **Format:** Exercise.

### 17. `think.explain-simply`: Explain a concept at the listener's level
- **Why [sourced]:** Kaplan-Moss's interview guide uses "explain X at two levels" to test tailoring. The red
  flag is hiding behind jargon. A DEV interviewer asks candidates to explain their solution to a PM, and
  suspects people who lean on jargon. Hello Interview's stakeholder question asks whether you can translate
  technical detail into something people can make decisions with.
- **Good vs. bad:** Bad: "An index is a B-tree over a column that reduces I/O." Good: "Like a book's index:
  instead of reading every page to find 'Paris', you jump to the page. The cost is that every new page means
  updating the index, so writes get slower." Outcome first, mechanism second, cost third.
- **Framework:** **Outcome, then analogy, then where the analogy breaks, then one real detail.** Then go one
  level deeper on request (the layered "zoom" explanation). Note: "Feynman technique" is a later label and was
  not Feynman's own method [sourced]. Teach the behavior, not the name.
- **Format:** Exercise (explain X to a 10-year-old, a PM, then a senior engineer). Strong candidate for a short
  animated walkthrough on layering.

### 18. `think.answer-first`: Lead with the answer, then support it (structured answers)
- **Why [mixed]:** Consulting's "answer first / pyramid" norm. Tech Interview Handbook notes that how clearly
  you explain stories is evaluated. Rambling answers bury the signal [judgment → confirmed: very common interviewer
  complaint].
- **Good vs. bad:** Bad: a chronological 4-minute walk-through before reaching the point. Good: "Short answer:
  Postgres. Three reasons: transactions across orders and inventory, a team that knows it, and scale that fits
  one node for 2 years. Want me to go deeper on any?"
- **Framework:** Answer, then 2–3 numbered reasons, then an offer to go deeper. Signpost ("three things…").
- **Format:** Exercise. Restructure a rambling answer.

### 19. `think.tell-me-about-yourself`: The 60–90 s opener (promoted from Tier 2)
- **Why [judgment → revised: promoted to Tier 1; every Indian loop, HR or technical, opens with "introduce yourself", and it sets the frame for all follow-ups]:** Structure: current role and scope, then 1–2 proof points with numbers, then why this role. Not a chronological CV or a recital of college and school marks.
- **Good vs. bad:** Bad: 4 minutes from 10th-standard onward, ending with "so that's about me". Good: "I'm an SDE-2 at a payments company, owning the settlement service (about 2M txns/day). Last year I cut reconciliation time from 6 h to 40 min. I'm looking for a role with more ownership of data-heavy systems, which is why this team." Interviewers then pick a thread, so plant 2 you can defend (see `think.survive-follow-ups`).
- **Format:** Exercise. Rewrite a CV-recital into the 3-part opener; tune it to a product company vs. a service-company client round.

### 20. `think.manage-nerves-and-reset`: Stay calm and structured, and reset after a bad answer
- **Why [judgment]:** Added for the audience goal (walk in without anxiety). Not body-language tricks. This is a procedural concept: nerves are managed by having a protocol, so there is nothing to panic about. It links the other Tier 1 protocols (clarify, stuck, I-don't-know) into one routine.
- **Good vs. bad:** Bad: blanking on question 2, spiralling, and giving weak answers to questions 3-5 because of it. Good: they pause, take 5 seconds, say "let me structure this", run the clarify checklist, and when one answer goes badly they say "I'd like to revisit that at the end if time permits" and treat the next question as a fresh start. One bad answer in a multi-round loop rarely decides the outcome; panic can.
- **Framework:** (1) Before: a fixed 10-minute routine (re-read your story bank and 2-3 protocols, not new topics). (2) During: pause 5 s before answering; "let me think for a moment" is acceptable. (3) Blank mind: restate the question aloud, then jump to the stuck protocol. (4) After a bad answer: one-line recovery, then move on; do not apologise repeatedly. (5) Between rounds: reset, do not post-mortem. Normalise: interviewers expect hesitation; only invisible stuck-ness costs points.
- **Format:** Exercise (pick the best recovery line for a scenario) plus a short animated "routine" walkthrough. Keep it procedural and short; no breathing-exercise or confidence-tip content.

### 21. `think.salary-negotiation-and-hr-round`: HR round, CTC and negotiation basics (India)
- **Why [judgment]:** Added for the audience. At 20-50 LPA the HR/offer stage is where candidates lose lakhs, or get nervous and lowball themselves. It is real, recurring and procedural. Not a company-specific guide.
- **Content:** Know the CTC structure: fixed vs. variable, joining/retention bonus, ESOPs/RSUs with vesting schedule, and in-hand vs. CTC (PF, gratuity, insurance, taxes). Compare on fixed + expected variable + equity value, not headline CTC. Handle "current CTC / expected CTC": share a range anchored to market and the role's level, not just a % hike over current pay; some candidates decline to share current CTC [verify current local norms; several states and companies discuss limits on asking about pay history, status unverified]. Notice period: know your actual contract terms, buy-out and negotiable early release, and do not promise a date you cannot meet. Standard HR questions: why are you leaving, why us, where in 5 years (answer with a pull toward the new role, never a complaint about the current employer). Negotiation: be polite and specific, use a competing offer as information, ask for a written offer before resigning, and negotiate several components (base, joining bonus, equity, level/title), not only base. Counter-offers from the current employer: weigh why they only matter now.
- **Good vs. bad:** Bad: blurting a number under pressure, accepting on the call, or badmouthing the manager. Good: "I'm looking at roles in the 38-42 LPA fixed range for this level; I'd like to understand the full structure first." 
- **Format:** Exercise (script a reply, compare two offers on a CTC breakdown). Short animated CTC waterfall (headline CTC down to in-hand) is optional.

---

## 3. Tier 2: High value (17)

### `think.handle-pushback`: Defend or update under challenge
- **Why [sourced]:** The weakest design candidates "become defensive or dismissive". Interviewers often push
  back on purpose to see whether you defend with reasons or fold immediately.
- **Good vs. bad:** Folding ("you're right, let's use NoSQL") or digging in, versus "Good point. If writes are
  10× what I assumed, the single primary breaks. I'd shard by user_id. If not, I'd keep it."
- **Framework:** Restate the challenge, test it against the requirements, then update or defend with the reason
  you would keep your position. *Format:* exercise.

### `think.case-issue-tree`: Build a custom MECE structure for a case
- **Why [sourced]:** Memorized frameworks are spotted quickly and read as not thinking. MECE is a *quality
  standard*, not a framework. Generic trees fail because they don't fit the case.
- **Good vs. bad:** Reciting "Porter's five forces" for a pricing question, versus a 3–4 branch tree built
  from the client's actual decision.
- **Framework:** Start from the decision the client must make. Branches must be mutually exclusive and add up to
  the whole. Say the hypothesis you would test first. *Format:* animated walkthrough plus exercises.

### `think.profit-diagnosis`: Profitability: revenue − cost decomposition
- **Why [mixed]:** The single most common case type. Profit = price × volume − (fixed + variable × volume). The
  skill is isolating *which* lever moved, using data, before brainstorming fixes.
- *Format:* exercise with small datasets.

### `think.market-sizing`: Market sizing (top-down vs. bottom-up)
- **Why [sourced]:** A staple of PM, consulting and some DS loops. Segment by user ("the product is about the
  user", Rocketblocks). *Format:* exercise. Overlaps with `think.fermi-estimate` but focuses on revenue/TAM.

### `think.metric-drop-diagnosis`: "Metric X dropped 10%": root-cause reasoning
- **Why [sourced]:** DS/PM product cases. Pitfalls named include not connecting analysis to business
  outcomes, not clarifying, and dodging with "I'd gather data".
- **Framework:** Check that the drop is real (definition, logging, seasonality), then decompose (platform, region,
  new vs. returning, funnel step), then separate internal causes (release) from external ones (competitor,
  holiday), then form hypotheses, then pick the cheapest test. *Format:* animated walkthrough plus exercises.

### `think.choose-metrics`: Choose success metrics and guardrails
- **Why [sourced]:** Product-sense rubrics: identify user problems, and make solutions "measurable".
- **Good vs. bad:** "Track DAU" versus a north-star tied to user value, 2 input metrics and 1–2 guardrails
  (e.g. reports per post). *Format:* exercise.

### `think.prioritize-explicitly`: Prioritize with stated criteria
- **Why [judgment → confirmed]:** It shows up in PM, design ("what do we build first") and behavioral answers. Name
  impact, effort, risk and reversibility, then rank. *Format:* exercise.

### `think.scope-to-level`: Calibrate story scope to the target level
- **Why [sourced]:** Meta checks whether a story's scope fits a junior, senior or staff engineer. Staff
  candidates "own the gap" in ambiguity, while seniors escalate it. The same story reads differently depending on
  how the impact is framed.
- *Format:* exercise. Reframe this story for an L5 vs. an L6 loop.

### `think.ambiguity-story`: Owning an ambiguous problem (behavioral)
- **Why [sourced]:** "Creates clarity from vague problems" is the senior marker. A strong story shows you
  defined the boundaries, including what you chose *not* to do. *Format:* exercise.

### `think.interview-time-budget`: Manage the clock in a 45-minute round
- **Why [mixed]:** Prep sites suggest ~20 min per question when there is a follow-up (not an official rule).
  Running out of time without working code is a common outcome [judgment → confirmed].
- **Framework:** Coding: clarify 5, approach 5–8, code 15–20, test 5. Design: requirements 5–8, high level 10,
  deep dives 20, wrap-up 3. Check in at the halfway point. *Format:* short animated walkthrough.

### `think.complexity-aloud`: Justify complexity, don't just state it
- **Why [judgment → revised: stays Tier 2 but fold into `think.verify-your-own-code` / `dsa.big-o-analysis` question items if authoring time is short]:** "O(n log n)" without a reason invites a probe. Tie it to the loop or structure, and
  mention space and the dominant term. *Format:* exercise.

### `think.design-deep-dive`: Choosing and running a deep dive
- **Why [mixed]:** Design rubrics score depth on 1–2 components. Picking the real bottleneck (hot keys, fan-out,
  consistency) beats touring every box. *Format:* exercise. Which component would you dive into, and why?

### `think.tell-me-about-yourself`: (promoted to Tier 1 as item 19; see above)
- **Why [judgment → revised: promoted to Tier 1]:** It sets the interviewer's frame. Structure: current role and scope, then 1–2 proof
  points with numbers, then why this role. Not a chronological CV. *Format:* exercise.

### `think.machine-coding-round`: Approach for a time-boxed working-code round
- **Why [judgment]:** Added for the audience. Many Indian product companies (Flipkart, Swiggy, Razorpay style loops) run a 60-90 min "machine coding"/LLD round that scores working, extensible, cleanly structured code, not just an algorithm. Process concept only; the OOP/LLD content is owned by other domains (do not duplicate).
- **Framework:** Read requirements and list the must-have vs. extension features; agree scope with the interviewer; model entities first; get a working vertical slice running early; add features in priority order; leave 10 minutes to test and tidy. *Format:* exercise plus time-budget walkthrough (may merge with `think.interview-time-budget`).

### `think.fermi-estimate`: Fermi estimation: decompose, anchor, sanity-check (demoted from Tier 1)
- **Why [sourced; judgment → revised: demoted to Tier 2, mainly asked in PM, consulting and some DS loops; SDE loops use `think.estimate-to-decide` instead]:** Exponent and Rocketblocks: interviewers score the decomposition, reasonable
  assumptions, clean arithmetic and dropping minor factors. "Interviewers don't expect the exact answer."
- **Good vs. bad:** Bad: guessing a number, or a decomposition that has nothing to do with how the market buys.
  Good: they choose population-based or supply-based decomposition, state each factor with a reason, compute
  cleanly, then cross-check with a second method or a known anchor, and adjust.
- **Framework:** Clarify the unit and scope, then pick a **driver tree** (top-down or bottom-up), then
  estimate leaves with anchors, then compute, then **sanity-check** (second method, per-capita reasonableness,
  order-of-magnitude comparison), then state a range and the most sensitive assumption.
- **Format:** Exercise is primary. Add a short animated walkthrough of a driver tree.

### `think.first-principles`: Reason from first principles instead of reciting (demoted from Tier 1)
- **Why [mixed; judgment → revised: demoted to Tier 2, overlaps `discuss-tradeoffs` and `survive-follow-ups`, and is a mindset rather than a drillable protocol]:** "Interviewers can tell within 30 s whether you're reasoning or reciting" (vendor claim). A
  memorized design worked backward is a Blind red flag. Senior loops probe "why" until recall runs out
  [judgment → confirmed].
- **Good vs. bad:** Bad: "Caches improve performance." Good: "A cache helps when reads repeat and staleness is
  tolerable. Hit rate depends on skew. For a uniformly random key space it's nearly useless, and it adds an
  invalidation problem."
- **Framework:** What is the underlying constraint (physics, cost, latency, human behavior)? What follows
  from it necessarily? Where does the usual rule stop holding?
- **Format:** Exercise. "Derive why X" prompts, with a model answer that names the governing constraint.

### `think.correct-yourself`: Catch and correct your own mistake mid-answer
- **Why [judgment → confirmed]:** Self-correction ("wait, that double-counts; fixing") reads as rigor. Hiding a known
  error reads as a red flag. *Format:* exercise.

---

## 4. Tier 3: Nice to have (8)

- `think.questions-for-interviewer`: Ask questions that show judgment ("how do you decide what not to build?"),
  not "what's the culture like". Low score weight [judgment → revised: promote to Tier 2; Indian rounds almost always end with "any questions for us?", so it is cheap and asked every time]. *Exercise.*
- `think.weakness-question`: A real, non-fatal weakness plus its mitigation. Not "perfectionism" [sourced:
  fake weaknesses are seen through]. *Exercise.*
- `think.analogy-limits`: Say where your analogy breaks so it doesn't mislead. Supports `think.explain-simply`.
  *Exercise.*
- `think.diagram-while-talking`: Draw as you speak. Formation.dev says designs described out loud with little
  drawn are hard to evaluate. *Short animation.*
- `think.debug-by-hypothesis`: Debugging rounds: reproduce, hypothesize, bisect, verify. Narrate the hypotheses.
  *Exercise.*
- `think.estimate-ranges`: Give ranges and name the most sensitive assumption. Avoid false precision.
  *Exercise.*
- `think.written-tradeoffs`: Write a take-home README or design-doc section with alternatives considered.
  *Exercise.*
- `think.influence-without-authority`: Behavioral variant for senior/staff candidates. Fold it into the story
  bank unless the loop targets staff. *Exercise.*

---

## 5. Exercise seeds (24)

**Clarify / assumptions**
1. "Write a function that returns the top K items." List the 5 questions that change your solution most, and
   rank them.
2. "Design a URL shortener." Write 3 functional requirements, 3 non-functional ones and 2 explicit non-goals in
   under 2 minutes.
3. "Our signup conversion is low, fix it." What do you ask before proposing anything?
4. A model answer to "merge intervals" is given. Identify the 3 unstated assumptions.

**Think aloud / stuck / hints / I don't know**
5. Rewrite this silent-then-mumble transcript (two-sum) into useful think-aloud: decisions plus reasons.
6. You're stuck on "longest substring without repeating characters" after the brute force. Apply the stuck
   protocol step by step.
7. The interviewer says: "What if the array were sorted?" What is the hint pointing at, and what do you say?
8. "How does a Bloom filter work?" You've never used one. Answer with admit, adjacent, reason, label.
9. "What's the default isolation level in Postgres?" You're unsure. Answer honestly in 2 sentences.

**Estimation**
10. How many piano tuners work in Chicago? Do it two ways, then reconcile.
11. Estimate the storage needed for 5 years of WhatsApp-style text messages for 2B users. State the most
    sensitive assumption.
12. An app has 50M DAU and each user loads 20 feed items. What peak read QPS is that, and does it fit one cache
    node? End with "so…".
13. Estimate the annual revenue of a single busy city-center coffee shop. Sanity-check it against rent.
14. How many EV chargers does a mid-sized country need by 2035? Do it top-down and bottom-up.

**Trade-offs / first principles**
15. SQL vs. document store for an e-commerce order system. Give options, criteria, a choice, and what would
    change your mind.
16. Polling vs. WebSockets vs. SSE for a live sports-score page with 1M viewers.
17. From first principles: why do database indexes speed reads but slow writes, and when is an index useless?
18. Microservices vs. a monolith for a 6-engineer startup. Answer first, then reasons.

**Explain simply**
19. Explain DNS to a 10-year-old, then to a PM, then to a senior engineer. Each version is one paragraph and
    the analogy must name where it breaks.
20. Explain eventual consistency to a stakeholder deciding whether to show a "likes" count that is 5 s stale.

**Cases / product**
21. A grocery chain's profit fell 15% while revenue was flat. Build the issue tree and say which data you
    request first.
22. Instagram Stories daily posters dropped 8% week over week. Walk through root-cause reasoning.

**Behavioral**
23. "Tell me about a time you disagreed with a senior engineer." Write it with the 20/60/20 budget, then
    answer 3 levels of follow-ups ("why not X?", "what did they say?", "what would you change?").
24. Rewrite this weak story: "We had a slow service, we added caching, and it went much better." Use "I"
    decisions, a rejected alternative, numbers and a learning.

---

## 6. Fluff / skip list

- **Memorized case frameworks recited by name** (Porter, 4P, "the profitability framework" applied
  unmodified). Interviewers flag recitation. Teach custom MECE trees instead.
- **"Never say I don't know."** Bluffing is the worse failure (Blind, DEV, HN consensus). Teach the
  admit-and-reason protocol.
- **Fake-weakness scripts** ("I'm a perfectionist"). Seen through, and they score as low self-awareness.
- **STAR as a rigid four-part script with a long Situation.** The failure is the 70% spent on setup. Keep
  STAR as a skeleton with a time budget.
- **"Narrate every keystroke."** Volume isn't the signal. Communication is the lowest-leverage score per
  interviewing.io's data. Narrate decisions.
- **"Ask lots of questions to look engaged."** Ask questions that change the solution. After about 5, state
  assumptions.
- **Memorizing latency/throughput tables to precision.** Only order of magnitude matters, and stale numbers
  are a tell. Teach a handful of anchors.
- **Template system designs** ("the Netflix design") worked backward. This is a named red flag.
- **Leadership-principle keyword stuffing** ("I showed Bias for Action…"). Bar Raisers probe for real depth.
  Name the behavior, not the label.
- **Rote product frameworks (CIRCLES etc.) recited step by step.** Same problem as case frameworks. Keep the
  underlying moves (user segments, pain points, metrics).
- **Body-language, power-pose and "sound confident" tricks.** Not in any rubric found. Off-topic for an SRS app.
- **"Feynman technique" as a branded method.** The label isn't Feynman's own. Teach layered explanation directly.

---

## 7. Sources consulted (via search-result excerpts; full-page fetch was blocked)

- https://interviewing.io/blog/does-communication-matter-in-technical-interviewing-we-looked-at-100k-interviews-to-find-out: 100K interviews; communication is least valuable per point vs. code and problem-solving.
- https://news.ycombinator.com/item?id=31423699: HN discussion of the above; a critique that mock vs. real interviews aren't split out.
- https://dimakorolev.substack.com/p/talk-is-cheap-show-me-the-code: co-author's "talk is cheap" framing.
- https://blog.interviewing.io/ive-conducted-over-600-technical-interviews-on-interviewing-io-here-are-5-common-problem-areas-ive-seen: coding too soon, half-thoughts, no clarifying questions.
- https://interviewing.io/blog/how-software-engineering-behavioral-interviews-are-evaluated-meta: Meta behavioral evaluation (intro only seen); scope vs. level.
- https://www.techinterviewhandbook.org/behavioral-interview-rubrics/: behavioral interviews evaluated against company values; story clarity evaluated.
- https://techinterviewhandbook.org/coding-signals: coding signal categories (title and excerpt only).
- https://www.techinterviewhandbook.org/behavioral-interview-senior-candidates/: senior behavioral expectations.
- https://www.tryexponent.com/blog/google-coding-interview-rubric: Google rubric of four areas (algorithms, coding, communication, problem solving).
- https://www.teamblind.com/post/google-interviewers-whats-the-passing-bar-for-coding-rounds-at-google-1brpoozw: "code >80% there", strong follow-ups.
- https://www.teamblind.com/post/what-are-some-red-flags-during-a-system-design-interview-vh2jw4ha: memorized-design-backwards red flag.
- https://hellointerview.substack.com/p/what-your-system-design-interviewer: defensiveness under feedback is the weakest signal.
- https://formation.dev/blog/top-system-design-mistakes-how-to-pass-interviews: talking without drawing is hard to evaluate.
- https://www.techinterview.org/post/3233474325/coding-interview-system-design-common-mistakes-red-flags-what-interviewers-look-for-tips-anti-patterns-communication/: no trade-offs, "universally correct" designs.
- https://engineeringenablement.substack.com/p/common-mistakes-in-system-design: jumping into boxes without requirements.
- https://www.freecodecamp.org/news/interviewing-prep-tips-and-tricks/: restate the problem, deliberate ambiguity.
- https://ygongdev.github.io/blog/categories/computer-science/what-i-look-for-in-a-technical-interview-as-a-software-engineer-interviewer: interviewer-side view; too few clarifying questions.
- https://www.tryexponent.com/courses/pm/estimation/estimation-rubric: estimation rubric; "very weak" = rushing or no questions.
- https://www.rocketblocks.me/guide/pm/estimation-interviews.php: too few assumptions; segment by user.
- https://www.casestar.io/insights/framework-trap: recitation spotted fast; MECE as a standard (vendor).
- https://umbrex.com/resources/the-future-consultants-guide-to-case-interviews/frameworks-how-to-use-them-without-becoming-framework-dependent/: generic frameworks don't fit cases.
- https://preplounge.com/en/consulting-forum/relying-on-memorised-frameworks-20785: forum view against memorized frameworks.
- https://managementconsulted.com/top-10-case-interview-mistakes/: common case mistakes.
- https://aboutamazon.com/news/workplace/amazon-job-interview-questions-tips-bar-raisers: Bar Raiser role; STAR; stories per LP.
- https://igotanoffer.com/blogs/tech/amazon-behavioral-interview: ex-Bar Raiser rejection reasons ("not enough I").
- https://intervue.io/blog/blog-amazon-leadership-principles-interview-guide: follow-ups 3–4 deep; quantify.
- https://dzone.com/articles/how-to-stand-out-in-engineering-behavioral-intervi: "I" not "we".
- https://careerenlightenment.com/star-is-easy-to-know-doing-it-right-is-the-hard-part: vagueness is the top STAR failure.
- https://prachub.com/learning/behavioral-interview-mastery/common-pitfalls-and-how-to-avoid-them: 70% on setup; missing reflection.
- https://www.teamblind.com/post/do-you-bluff-when-you-do-no-know-the-answer-to-the-question-in-an-interview-ksghqwkp: admitting a gap raised credibility.
- https://forketyfork.github.io/blog/2023/05/24/dont-say-i-dont-know-a-horrible-advice: against the "never say I don't know" advice.
- https://dev.to/krzysztof_fraus/how-to-say-i-dont-know-in-a-technical-interview-ajk: name the gap, then reason.
- https://jacobian.org/2021/feb/8/interview-questions-explain-a-topic/: the explain-at-two-levels question; jargon red flag.
- https://www.hellointerview.com/community/questions/technical-concept-stakeholders/cmhy2ye2s009m08adsset1nrm: translating detail into decisions.
- https://www.builtin.com/articles/tell-me-about-time-you-failed: what the failure question probes.
- https://inexactscience.substack.com/p/the-most-common-data-science-interview: premature problem-solving in DS.
- https://mentorcruise.com/blog/4-common-mistakes-in-product-sense-interviews/: dodging with "I'd gather data".
- https://moshesham.github.io/Data-Science-Analytical-Handbook/supplementary/key-insights-tips-meta: not linking analysis to business outcomes.
- https://dev.to/rajkiran_389/system-design-back-of-envelope-estimation-the-skill-that-separates-senior-engineers-from-8ok: estimation serves design decisions; stale numbers are a tell.
- https://highscalability.com/google-pro-tip-use-back-of-the-envelope-calculations-to-choo/: Dean's framing of estimates for comparing designs.
- https://spawn08.github.io/system-design-interview/advanced/behavioral_leadership: senior vs. staff scope; owning ambiguity.

**Gaps:** No direct Reddit threads surfaced. Full texts of the interviewing.io, TIH and Hello Interview articles
were not readable. Frequency rankings beyond the cited failure lists are expert judgment. Worth a follow-up
pass with interviewing.io and techinterviewhandbook.org allowed in the network settings.
