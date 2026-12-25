A **hallucination** is when an LLM (large language model) writes something fluent and confident that is **false or not backed by any source**.

Why care: "What is hallucination?" and "Why does an LLM hallucinate?" are among the most common fresher GenAI questions, and every real LLM feature has to deal with it.

**An example** (illustrative). Ask: "Give me a source showing that honeybees sleep." The model replies:

```text
Yes, honeybees sleep in short bouts, mostly at night
(Smith & Lee, 2015, Journal of Insect Rest Studies, 12(3), 45-52).
```

The first sentence is true. The citation looks precise, but **no such paper exists**. The authors, year, journal and pages were all invented.

**Why it happens.**
- An LLM writes by **predicting a likely next token**, over and over. It has no built-in database to look facts up in, and no step that checks the truth.
- From its training text it learned the **shape** of many answers. A citation is "authors, year, journal, volume, pages".
- When it does not hold the real fact, the most likely continuation is still a well-formed answer. Each slot gets a **plausible** token, even when no candidate is clearly right.
- Its training text rarely says "I don't know", so the model rarely does either. And the tone sounds **equally sure** whether the content is right or wrong.

**Where it hits hardest.**
- Specific details: names, numbers, dates, quotes, citations, links.
- Rare topics with little training text.
- Events after its training data was collected.
- Long answers, where small slips pile up.

**What to take away.** Confident wording is not evidence. Hallucination can be reduced, by giving the model sources and checking its output, but not removed completely, because it comes from how the model generates text.

> A hallucination is fluent, confident output that is false or unsupported, like an invented citation. It happens because an LLM predicts plausible next tokens instead of looking facts up, so when it lacks a fact it still fills in the shape of an answer.
