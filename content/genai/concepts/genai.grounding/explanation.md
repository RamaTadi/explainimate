**Grounding** means the model answers from **source text you give it** in the prompt, not from what it memorised in training. **Citing** means it marks which source backs each sentence, so every claim can be checked.

Why care: "What is grounding?" and "How do you make the model cite sources?" come up in every interview about reliable LLM (large language model) apps.

**How to ask for citations.**
1. **Number the passages** you put in the prompt: [1], [2], [3]. They usually come from a search over your documents.
2. **Instruct**: "Answer only from these sources. After each sentence, write the number of the source that supports it. If they don't cover the question, say I don't know."
3. **Check** the answer before showing it.

```python
import re
sources = {1: "Pro plan refunds are available within 14 days of purchase.",
           2: "Refunds are paid to the original card in 5-7 business days."}
prompt = "Answer using only these sources. Put [n] after each sentence.\n"
prompt += "\n".join(f"[{n}] {text}" for n, text in sources.items())

answer = "You can get a refund within 14 days [1]. Phone support is free [4]."
cited = {int(n) for n in re.findall(r"\[(\d+)\]", answer)}
print(cited - sources.keys())   # {4}: cites a source that was never given
```

**Two checks, not one.**
- **Does the cited source exist?** A cheap code check, as above.
- **Does it actually support the sentence?** A model can attach a real citation to a claim the passage never makes. In the lesson, a sentence about annual plans cites [3], but [3] only talks about email support. Check support with word overlap, a second model acting as a judge, or human review of a sample.

Sentences that fail are removed, rewritten, or replaced with "I don't know".

**Why it is worth it.**
- Readers can **verify** each claim by following its link.
- Wrong answers become **visible**: you can see which sentence has no real support.
- You can **measure** quality: the share of sentences their citations really support.

A citation is not proof by itself. It is a pointer that makes checking possible.

> Grounding means answering from supplied source passages instead of memory. Number the passages, ask for [n] after each sentence, then check that each cited passage exists and really supports its sentence.
