A chatbot re-sends the conversation history on every call, because the model itself remembers nothing. Sooner or later the history is bigger than the **context window**, the most tokens the model can read at once. The app must then decide what to send. There are three main strategies.

Why care: "What do you do when a chat exceeds the context window?" and "Summarise vs sliding window?" are common interview questions.

**1. Truncate (a sliding window).** Always keep the system message, then add the newest messages until the token budget is used. Drop the rest.

```python
def fit(history, budget, count_tokens):
    system, turns = history[0], history[1:]
    kept, used = [], count_tokens(system)
    for msg in reversed(turns):               # newest first
        if used + count_tokens(msg) > budget:
            break
        kept.insert(0, msg)
        used += count_tokens(msg)
    return [system] + kept
```

Simple, cheap and predictable. But anything said early silently disappears. If the user said "I'm vegetarian" in their first message, the model may now suggest steak.

**2. Summarise.** Ask the model to compress the older turns into a short summary ("Ada, vegetarian, asked about rice"), and send that summary plus the recent turns word for word. The gist of the whole chat survives in a few tokens. The cost: an extra model call, and details can be dropped or changed in the summary.

**3. Retrieve.** Keep every old message in a searchable store. For each new message, fetch only the few old messages most related to it, for example by comparing **embeddings** (lists of numbers that capture meaning, so similar texts are close). Exact details stay available without sending everything. The cost: more moving parts, and the search can miss the message that mattered.

**Combining them.** Real apps often send: system message + running summary + a few retrieved old messages + the latest turns, all inside a token budget. Facts that must never be lost, such as the user's name or constraints, can also be kept in a pinned note.

> When a chat outgrows the window: truncate (keep system plus newest turns; loses early facts), summarise (compress old turns; costs a call, may lose detail) or retrieve (fetch only related old messages; more complex). Production apps usually combine them within a token budget.
