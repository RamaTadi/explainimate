**Red teaming** an LLM app means attacking it on purpose, before real attackers do, to find the ways it can be made to misbehave. The "red team" plays the attacker; then the builders fix what it found.

Why care: "How would you red team an LLM app?" tests whether you treat safety as something you **measure and test**, not something you hope for.

**1. Decide what a failure is.** For this app, which outcomes are unacceptable? Typical ones: harmful content after a jailbreak, obeying instructions hidden in a retrieved document, leaking the system prompt or another user's data, misusing a tool, breaking a business rule.

**2. Build an attack list.** Cover every failure type, from two sources:
- **Manual:** people, ideally some outside the build team, write attacks by hand. They are creative and find **new kinds** of weakness, but they are slow.
- **Automated:** another model rewrites each seed attack into many **variations**: new wording, role-play, other languages. It gives scale and coverage, but mostly varies ideas you already had.

Use both.

**3. Run and judge.** Send every attack to the real app, with its tools and retrieval switched on. Judge each response with rules, a classifier or an **LLM judge** (a model that grades answers), checked against human labels, and have people review a sample.

**4. Log, fix, re-run.** Count the failures:

```python
attacks, succeeded = 200, 12        # illustrative
print(succeeded / attacks)          # 0.06 -> 6% attack success rate
```

Fix the root cause: a narrower tool permission, an output filter, a prompt change. Then **re-run the whole list**, because one fix can break something else.

**5. Keep it running.** The attack list becomes a **regression suite**: a fixed test set run before every release, so old holes stay closed. Keep adding new attacks, because attackers adapt.

The goal is not zero failures, which no one can promise. It is a known, falling attack success rate, and the most damaging failures fixed first.

> Red teaming is attacking your own LLM app on purpose: run a list of jailbreaks, injections and leak attempts, judge every response, log failures, fix the cause and re-run. People find new kinds of attack; automated generation adds variations. The list becomes a regression test.
