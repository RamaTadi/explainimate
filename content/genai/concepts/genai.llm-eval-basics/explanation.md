**Evaluating** an LLM means measuring how good its answers are. It is hard because an LLM writes free text, and free text has no single right answer to compare against.

Why care: "how would you evaluate this LLM app?" comes up in almost every GenAI interview.

**The easy case: a classifier.** A spam filter outputs one label per email. You compare it with the true label and count: 95 right out of 100 is 95% **accuracy**. One input, one right answer, one number.

**The LLM case.** Ask "How long do I have to get a refund?" and compare two versions of your app:

```text
reference: "30 days"
v1: "Refunds are allowed within 30 days."
v2: "You have a month to get your money back."
```

An **exact-match** check (are the strings identical?) marks both wrong, yet both are right. Four things make this hard:

1. **Many right answers.** The same meaning can be worded in endless ways.
2. **Quality has several sides.** An answer can be correct but rude, helpful but unsafe, or right but in the wrong format. One score hides which side failed.
3. **Outputs vary.** With sampling, the same prompt gives different text on each run, so one try per question proves little.
4. **Often there is no reference.** For a summary or an email reply, nobody wrote the one correct answer.

**So you evaluate in layers.** First write down what "good" means for your app. Then collect a fixed set of realistic test questions and grade answers with a mix of methods:

- **Automatic checks** where code can decide: the JSON is valid, the code passes its tests, the price matches the database.
- **Reference metrics** that count word overlap with a known answer, useful only when wording is fairly fixed.
- **Human raters** who score answers against a written checklist called a **rubric**: slow and costly but trusted.
- **An LLM as judge**: another model grades with the rubric, fast and cheap, but checked against human grades first.

Rerun the whole set after every prompt or model change.

> "LLM output is open-ended: many answers are right, quality has several sides and outputs vary run to run, so exact match fails. I define what good means, build a test set, and combine code checks, reference metrics, human rubric grading and a validated LLM judge."
