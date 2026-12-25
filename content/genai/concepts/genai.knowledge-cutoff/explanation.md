A model only knows what was in its training data, and that data was collected up to a certain date: its **knowledge cutoff**. It knows nothing that happened after.

Why care: "Why does a model not know today's news?" is a classic fresher question, and the fix, putting fresh information in the prompt, is the reason search and retrieval are bolted onto LLM (large language model) apps.

**How the cutoff happens.**
1. Pretraining reads a huge collection of text gathered up to some date.
2. Training ends and the model's **weights**, its learned numbers, are **frozen**. Answering questions does not teach it anything.
3. The model is released months later and then used for a year or more.

So the gap between what the model knows and the real world **keeps growing** while it is in use.

**Thin knowledge near the cutoff.** When the data was collected, little had been written yet about the last few months. So even before the cutoff, the most recent events are known only patchily.

**What goes wrong.** Ask about something after the cutoff, such as last week's match or the newest version of a library. The model rarely says "I can't know that". It tends to give a **stale answer**, the latest one it saw, or invents one, in the same confident tone. It may not even know today's date, and can act as if it is still near its cutoff.

**The fix: bring the present into the prompt.**
- **Today's date**, usually added to the system prompt by the app:

```python
from datetime import date
today = date(2026, 12, 20)   # in a real app: date.today()
system = f"Today's date is {today:%d %B %Y}. Use the search results for recent events."
print(system[:33])           # Today's date is 20 December 2026.
```

- **Fresh facts** fetched at question time from a search, a database or another tool, and placed in the prompt. This is the idea behind retrieval-augmented generation (RAG).

Retraining is expensive and only moves the cutoff forward, so apps rely on fresh context instead.

> A model knows only its training data, collected up to its knowledge cutoff; its weights are then frozen while it is used for months or years. It gives stale or invented answers about later events, so apps put today's date and fresh retrieved facts into the prompt.
