**Agentic RAG** turns retrieval into a tool the agent chooses to use. Instead of searching once with the user's exact question, the model decides whether to search, writes its own queries, reads the results and searches again until it has what it needs.

Why care: "RAG vs agentic RAG?" is a common mid-level question, and the follow-up is always about the cost.

**Plain RAG retrieves once.** The pipeline is fixed: embed the question as-is, fetch the top few chunks, answer. Ask:

> "Who manages the Berlin office, and how many leave days do they get?"

The single search finds chunks about the Berlin office. The leave rule for managers lives in a different document, and the question never mentioned "managers", so it isn't retrieved. The answer comes back half done.

**Agentic RAG searches in a loop.** Search is a tool in the agent loop:

```text
think:   first find out who the manager is
search:  "Berlin office manager"     → Ana Ruiz is the Berlin manager
think:   now I need the leave rule for managers
search:  "leave days for managers"   → managers get 30 days
think:   I have both facts
answer:  Ana Ruiz; 30 days [1][2]
```

The second query depended on what the first search found. That is a **multi-hop** question: each hop uses the previous answer. A fixed one-shot pipeline cannot write that second query.

**What the agent can decide.**

- **Whether** to search at all: "thanks!" needs no retrieval.
- **What** to search for: split a question into parts or rephrase a vague one.
- **Where** to search: the document store, a database or the web.
- **When** to stop: once the evidence answers every part.

**The cost.** Each round is another model call plus a search, so a question that took one call may now take three or four. That means more **latency**, the wait for an answer, more money, less predictable behaviour and a risk of looping.

**When it is worth it.** Use it for multi-part, multi-hop or vague questions, or when evidence is spread across sources and a wrong answer is costly. Keep plain RAG for simple lookups. In practice, send easy questions down the plain path, cap the number of searches, and log every query so you can check that each answer is backed by what was retrieved.

> "Plain RAG retrieves once with the user's question. Agentic RAG makes search a tool in the agent loop: the model decides whether and what to search, reads results and searches again. It handles multi-hop questions but costs more calls and latency, so I cap searches."
