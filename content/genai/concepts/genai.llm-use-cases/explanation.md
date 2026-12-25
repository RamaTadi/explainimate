An LLM (large language model) is strong at **language tasks where many answers are fine**, and weak at tasks that need **one exact or current answer**.

Why care: "Name three things LLMs are good at and three they are bad at" is a classic fresher question. It also tests whether you would ship an LLM where it will quietly fail.

**Why the split exists.** An LLM writes the most plausible continuation of its input, based on patterns learned from huge amounts of text. Plausible is perfect when there are many good answers. It is risky when only one answer is right.

**Good fit.**
- **Summarising** a long report or meeting.
- **Drafting and rewriting** emails, docs, or changing their tone.
- **Translating** between languages.
- **Extracting** fields, such as pulling the date and total from a messy invoice into a fixed format.

Each is language in, language out, and a person can quickly check the result.

**Weak spots.**
- **Exact long arithmetic.** Asked for 48,937 × 6,214, it predicts digits that look right instead of running the multiplication. A digit in the middle is often wrong.
- **Current facts.** Its knowledge stops at its **training cutoff**, the moment its training text was collected. Today's stock price is simply not in it.
- **Counting letters.** It reads text as **tokens**, chunks such as "straw" + "berry", not single letters, so "how many r's in strawberry?" can fail.
- **Real citations.** It can invent a paper title and author that sound real but do not exist.

```text
"Summarise this email thread"     -> good fit
"What is 48,937 x 6,214 exactly?" -> weak: use a calculator tool
"What is the share price today?"  -> weak: give it a search tool
```

**The fix is not "never use it"**. Pair the model with tools and checks: a calculator or code runner for maths, search or a database for fresh facts, your own documents for sources, and a human or automated check where mistakes are costly.

> "LLMs are good at language tasks with many acceptable answers, such as summarising, drafting, translating and extracting. They are weak at exact arithmetic, letter counting, facts after their training cutoff and real citations, because they predict plausible text. Tools and verification cover those gaps."
