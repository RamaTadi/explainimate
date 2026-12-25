A **response cache** remembers answers the LLM already gave, so the same question can be answered again **instantly and for free**, without calling the model.

Why care: "How can you cache LLM answers?" is a common question, and the good answer includes when caching is **dangerous**.

**Exact-match caching.** Turn the question (plus the model name and settings) into a lookup key and store the answer under it. The same text again gives the same key: a **hit**.

```python
cache = {}
def ask(question):
    key = question.strip().lower()           # same text -> same key
    if key in cache:
        return "HIT"                         # served from cache, no LLM call
    cache[key] = "Refunds within 30 days."   # stand-in for the LLM call
    return "MISS"

print(ask("What is your refund policy?"))    # MISS
print(ask("what is your refund policy? "))   # HIT
print(ask("How do refunds work?"))           # MISS
```

Exact match is safe but brittle: "How do refunds work?" is a different string, so it misses.

**Semantic caching.** Also store each question's **embedding** (a vector that captures its meaning). For a new question:

1. Embed it.
2. Find the most similar stored question by **cosine similarity**.
3. If the score is above a **threshold** (say 0.90), reuse that answer. Otherwise call the LLM and store the new pair.

Illustrative scores against "What is your refund policy?":
- "How do refunds work?" → 0.93: hit, correct.
- "What is your shipping policy?" → 0.86: miss, correct, because it is a different question.

**The danger: the threshold.** Set it to 0.80 and the shipping question "hits" and gets the **refund answer**, served confidently. Similar wording does not mean the same question. Tune the threshold on real pairs of questions and check how often a hit is wrong.

**Rules for safe caching.**
- **Never share personal answers** ("What is my balance?") between users. Include the user in the key, or skip caching.
- **Expire entries** (a time limit) and clear the cache when the prompt, model or source documents change.
- Cache only questions whose correct answer does not depend on the moment or the person.

Response caching skips the model call entirely. Prompt caching is different: it still calls the model, but reuses the processing of a repeated prompt prefix.

> A response cache reuses past answers: exact match on the question text is safe but misses rephrasings; a semantic cache reuses an answer when embedding similarity passes a threshold. Tune the threshold to avoid wrong hits, and never reuse personal or stale answers.
