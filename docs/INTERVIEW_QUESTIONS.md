# Real interview questions — the owner's running log and style guide

**This file is the single place for every interview question the owner comes across.** The owner keeps adding to it. It does two jobs:

1. **Defines how interview questions are asked**, so the Think / Interview block (`content/thinking/`) is built in that style.
2. **Steers all concept authoring in every domain** (explanations, recall, animations): a concept should leave the learner able to answer the questions in this log that touch it. See "How this log guides concept authoring".

Source: questions the owner recalled from real interview rounds (an AI-led interview and a financial-crime / AI-engineering loop). They set the **style** to imitate. Add them as items in `content/thinking/questions/` (ID prefix `think.`), following `docs/CONTENT_GUIDE.md` → "Questions and thinking items".

## How these interviews actually ask

The one question copied verbatim from the AI interview is the template:

> "When you review a colleague's pull request, what do you check first, and what do you leave for later? Could you describe one kind of bug that looks correct at a glance but is wrong, and the check that would catch it?"

Patterns to copy when writing prompts:

1. **Experience-based, first person.** "Have you worked on…", "What kind of tasks will you give…", "How will you design…". The candidate answers from their own work, so the model answer teaches a **structure**, not a script of someone's life.
2. **Two-part prompts.** A priority question plus a concrete example: "what do you check first **and** what do you leave for later", "describe one bug **and** the check that catches it", "how did you set it up **and** how do you reduce false positives". A strong answer addresses both halves and states a **ranking or reason** (first/later, why this check).
3. **Experienced vs. inexperienced contrasts.** "What does an experienced engineer look at compared to an inexperienced one?" Answer by naming the *different place each looks* (symptom vs. root cause, code vs. data/contracts).
4. **Verification and evaluation focus.** Many questions end in "how do you confirm / evaluate it?" Interviewers want the **checks you run**, not reassurance.
5. **Domain flavour: financial crime / fraud and agentic AI.** Fraud alerting, false positives, multi-step coding agents, AI-written code, evaluating models and agents.

## Where they fit

`content/thinking/` is "Think Like a Candidate". The current schema (`thinkingTypeSchema` in `src/content/schema.ts`) allows only `explain-simply`, `first-principles`, `estimation`, `case`. These questions are **experience / judgment** questions and do not fit those four cleanly.

- **Preferred:** add a fifth type `experience` (schema enum, `src/app/think/page.tsx` card, `ItemReview.tsx` label). Small code change, make it in its own commit.
- **Until then:** use `first-principles` for design/reasoning questions (3, 7) and `case` for scenario ones (5, 7); don't force the rest.

Cross-link to concepts where they exist (`relatedConcepts`) and don't duplicate a concept lesson inside a question.

## Authoring rules for these items

- **No fabricated experience.** Never write "At my last job I built X". Model answers use a clearly generic **worked example** ("Imagine a card-payments team…") plus a **template with blanks** the learner fills from their own work. State this in the answer.
- **Answer-first**, then structure, then one concrete example, then the caveat/limit (see `think.answer-first`).
- Spell out every abbreviation on first use (AML = anti-money-laundering, KYC = know-your-customer, SAR = suspicious activity report, PR = pull request, LLM = large language model). No jargon the learner hasn't met.
- `interviewerIsTesting` is mandatory and specific. `weakAnswers` are vague/"we"/no-metric answers, each with why it fails. `followUps` ≥ 3, written as the interviewer's likely next question.
- Fraud/finance items: stay at engineering level (data, rules, models, alerts, review workflow). No legal or regulatory specifics unless certain, and never claim a regulation requires something.
- Tags: `interview-recall`, plus topic tags (`code-review`, `fraud`, `agents`, `evaluation`…). Difficulty 2–3.

## The four existing items (the original style anchors)

The first four `think.*` items were written from the owner's earlier description of how questions are asked. They are short, open-ended, second-person prompts, answered by reasoning aloud, not by recalling a fact.

| ID | Type | Prompt style | What it models |
|---|---|---|---|
| `think.explain-regression-coefficients` | `explain-simply` | "Explain X to a person with no background" | Translate maths into the listener's money and decisions, then volunteer caveats (causation, extrapolation). |
| `think.shopkeeper-visits-per-year` | `estimation` | "What is the minimum number of times…? Explain your reasoning." | Business-sense estimate from a stated assumption; the reasoning is graded, not the number. |
| `think.train-delhi-kanyakumari` | `case` | "As the data scientist, what decisions would you analyze to…?" | Open business case: structure the problem, name data and decisions, prioritise. |
| `think.train-without-loss` | `first-principles` | A one-line "how would you…?" trick-style question | Reason from what a loss function is for, then name alternatives; don't recite. |

Shared shape: `modelAnswer` leads with the answer, then reasoning, then caveats; `interviewerIsTesting` names the skill; `weakAnswers` are the typical recited or jargon answers; `followUps` are the interviewer's next probes.

The recalled questions below are the *second* style: experience and judgment questions about the candidate's own work.

## How this log guides concept authoring

Every agent building concepts, animations or explanation text must treat this log as a direction setter, not only as Think content:

- **Interviews probe judgment, verification and trade-offs, not definitions.** When authoring a concept, include the angle an interviewer would test: how you would check it, what goes wrong, why you would choose it over the alternative, experienced vs. inexperienced reasoning.
- Before authoring a concept, scan this log for questions touching its domain (fraud and alerting → ML metrics and imbalance; agents and AI-written code → genai; code review and verification → Python and general engineering; upstream and data issues → data-engineering; evaluation → ML and genai). Make sure the lesson and its recall prompts equip the learner to answer them. Put the interview angle in a closing chapter or a recall prompt, never as trivia.
- This does not relax the beginner-first, no-trivia rules in `CLAUDE.md`. It decides which core ideas get emphasis.
- Link with `relatedConcepts` between the `think.*` item and the concept that teaches its mechanism.

## The question bank (recalled from real rounds)

Proposed IDs are permanent once published. Prompts are the recalled wording, lightly tidied.

### 1. `think.role-and-financial-crime-work`
**Prompt:** "Explain what you do and any financial-crime-related work you have done."
**Tests:** Can you describe your work in plain words, with a clear problem, your own part, and a result.
**Answer skeleton:** one-sentence role → the financial-crime problem (e.g. detecting suspicious transactions, customer risk scoring, sanctions/name screening, alert triage) → *your* part ("I built / owned / evaluated…") → how you knew it worked (a metric: alert precision, investigator hours saved, missed cases) → what you'd do next. If you have not done financial-crime work, say so, then name the closest adjacent work and the transferable idea (imbalanced data, false positives, auditability).
**Weak:** a job-title recital; "we" with no personal role; no metric; claiming domain depth you can't defend.
**Follow-ups:** What was the hardest data problem? How did you measure success? What went wrong in production?
**Link:** `think.tell-me-about-yourself`, `think.star-story-structure`.

### 2. `think.tasks-for-a-new-joiner`
**Prompt:** "When giving work to a new joiner, what kind of tasks will you give?"
**Tests:** Delegation judgment and mentoring, not a task list.
**Answer skeleton:** goal of the first weeks (learn the system, ship something real, build trust) → a **ramp**: read-and-run (set up, trace one request end to end) → small, low-risk, well-scoped fix with a clear "done" → a bounded feature touching one area → then ownership of something. Criteria for a good first task: **small, reversible, tested, visible, has a reviewer**. Say what you avoid (critical-path or ambiguous work with no support) and how you check in (early PR, pairing, feedback).
**Weak:** "whatever is on the backlog"; dumping an unclear big task; no support or feedback plan.
**Follow-ups:** What if they finish early / are stuck for days? How do you adapt for a senior hire?

### 3. `think.design-multi-step-coding-agent`
**Prompt:** "When dealing with a multi-step coding agent, how will you design the system?"
**Tests:** Agent system design with safety and verification, not a framework tour.
**Answer skeleton:** clarify the task and risk → **loop**: plan → act (tools) → observe → check → continue/stop → components: planner, tool layer (read/edit files, run tests, search), **sandbox** (isolated, limited permissions/network), **state and memory** (task log, context budget), **verification gates** (tests, linter, type-check, diff review) after each step, **limits** (max steps, cost, timeout), **human approval** for risky actions (deleting, pushing, secrets), **logging/traces** for replay → failure handling (retry with new info, roll back, escalate) → evaluation (task success rate on a fixed test set).
**Weak:** "call the LLM in a loop"; no sandbox, no stop condition, no verification; trusting the agent's own "done".
**Follow-ups:** How do you stop infinite loops? How do you handle a wrong edit three steps ago? What does the agent never get permission to do?

### 4. `think.review-a-colleagues-pull-request` *(verbatim from the AI interview)*
**Prompt:** exactly as quoted in the section above.
**Tests:** Priorities (what matters before what) and a concrete, true example of a subtle bug.
**Answer skeleton:** **First:** does it solve the stated problem, is it correct, safe and tested (behaviour, edge cases, data loss, security, breaking changes to callers). **Later / lighter:** naming, style, formatting, small refactors — automate with a formatter/linter, don't block on them. Then one example: *looks right, is wrong* — e.g. a retry that isn't idempotent (a payment charged twice), an off-by-one at a boundary, a join that silently duplicates rows, a timezone/null/`float` money bug, a cache key missing a field. **The check that catches it:** a test of the exact failing case, a property/idempotency test, a row-count assertion before/after a join, or a log/metric canary.
**Weak:** "I read it line by line"; listing style nits as priorities; an example with no catching check.
**Follow-ups:** What if the PR is 2,000 lines? What if the author is senior and you disagree? Do you run the code?

### 5. `think.fraud-alert-setup-and-false-positives`
**Prompt:** "Have you worked on any financial-fraud-detection alert? If so, how did you set it up, and what would you do to have fewer false positives?"
**Tests:** End-to-end alert thinking plus the precision/recall trade-off.
**Answer skeleton:** define the target (what fraud, what loss, what an alert triggers) → data (transactions, customer history, device/location) → detection: **rules** for known patterns + **model** score for the rest → **threshold set by cost**: a missed fraud costs more than a wasted review, but reviewer capacity is finite → alert queue with priority and case notes → **feedback loop**: investigator outcomes become labels. Reducing false positives: better features (customer's own normal behaviour, not global averages), segment thresholds, combine signals before alerting, suppress duplicates, tune on **precision at the review capacity**, track alert-to-confirmed rate, review rules that never fire usefully, and back-test before changing thresholds. State the trade-off: fewer false positives usually risks missed fraud, so show how you watched recall.
**Weak:** "raise the threshold"; accuracy as the metric on rare-event data; no feedback loop.
**Follow-ups:** Fraud is 0.1% of cases — how do you evaluate? How do you handle drift when fraudsters adapt? How do you explain an alert to an auditor?
**Link:** ML concepts on precision/recall and class imbalance.

### 6. `think.verify-ai-written-code`
**Prompt:** "Have you worked with agentic AI coding tools? If so, what steps do you take to confirm the code the AI wrote has no issues?"
**Tests:** Whether you treat AI output as untrusted draft code with evidence-based checks.
**Answer skeleton:** be honest about usage → **read the diff** (it is your code now) → run **tests**, and write or ask for a test of the *requirement* before trusting the code → linter, type-check, build → check for hallucinated APIs/packages, over-broad changes, deleted tests, hardcoded secrets → run it on real inputs and edge cases → small scoped tasks so the diff is reviewable → second review pass or human review for risky code → "no issues" is never claimable; say "no failing checks and I understand each change".
**Weak:** "I trust it if it runs"; "AI wrote tests so it's fine" (tests may mirror the bug).
**Follow-ups:** The AI changed a test to make it pass — what do you do? How do you handle security-sensitive code?
**Link:** `think.verify-your-own-code`.

### 7. `think.upstream-issue-experienced-vs-inexperienced`
**Prompt:** "How will you handle a scenario where the issue is with upstream tasks, and where does an experienced engineer look compared to an inexperienced one?"
**Tests:** Debugging and ownership across system boundaries.
**Answer skeleton:** first **contain** (stop bad data spreading: pause the pipeline, quarantine, alert downstream) → **find the boundary**: is the input wrong, late or changed (schema, nulls, volume, duplicates)? → compare to last-known-good, check upstream logs/lineage → **communicate** with the upstream owner with evidence (sample rows, timestamps) → fix: reprocess/backfill once it is corrected, add a **contract/validation check** at your input so it fails loudly next time. **Inexperienced:** stares at their own code, patches symptoms downstream, or blames upstream without evidence. **Experienced:** checks data and contracts first, shortens the time to detect, thinks about blast radius, backfill and prevention, and writes it up.
**Weak:** "I'd tell upstream to fix it"; silently patching the data downstream with no record.
**Follow-ups:** Upstream owner is unresponsive — now what? How do you backfill safely? How do you decide whose bug it is?

### 8. `think.build-and-evaluate-models-or-agents`
**Prompt:** "Have you worked on developing or fine-tuning new models or AI agents, and how will you evaluate them?"
**Tests:** Evaluation discipline: right metric, honest test set, error analysis.
**Answer skeleton:** state what you built and why (or the closest experience, honestly) → define success **before** building → a **held-out test set** that matches production (no leakage, time-split where relevant) → metrics tied to the goal (precision/recall for classification; task success rate, tool-call correctness, cost, latency for agents; human review or an LLM judge for open-ended output, checked against human labels) → **baseline** to beat (rules, previous model, base model) → **error analysis** (read the failures, group them) → regression test set so changes don't break old wins → online monitoring and a rollback plan.
**Weak:** "accuracy was 95%"; evaluating on training data; no baseline; trusting an LLM judge unchecked.
**Follow-ups:** How do you know your test set represents production? Fine-tune vs. prompt vs. retrieval — how did you decide? How do you detect drift?
**Link:** ML and GenAI concepts on evaluation metrics.

## Adding more recalled questions

When the owner shares new recalled questions, add them to this file first (same fields: prompt, tests, answer skeleton, weak answers, follow-ups), mark verbatim ones, then author them as `think.*` items. Keep IDs stable. Group by theme (behavioral, code review/quality, agentic AI, fraud/finance, evaluation, delegation/leadership).
