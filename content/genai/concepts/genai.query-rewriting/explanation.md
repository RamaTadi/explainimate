**Query rewriting** means using an LLM to improve the user's message *before* it is used for retrieval. RAG embeds whatever text you search with, and the raw message is often a poor search query.

Why care: "why rewrite the question before retrieval?" is a common RAG question, and conversational bots fail without it.

**1. Standalone rewriting.** In a chat, follow-ups lean on history:

- User: "How many vacation days do new staff get?" Bot: "18 days."
- User: "what about contractors?"

Searching for "what about contractors?" alone finds contractor *invoices*. An LLM first rewrites it using the history:

```python
history = ["How many vacation days do new staff get?", "18 days."]
question = "what about contractors?"
standalone = llm("Rewrite the last question so it makes sense on its own.\n"
                 f"Chat: {history}\nQuestion: {question}")
# "How many vacation days do contractors get?"
hits = store.search(embed(standalone), k=3)
```

Now retrieval finds the contractor leave policy. Here `llm`, `embed` and `store` stand for your model call, embedding model and vector database.

**2. Multi-query.** A vague or multi-part question ("is the laptop policy fair for remote staff?") is rewritten into several focused queries: laptop allowance for remote staff, shipping equipment home, laptop replacement. Each is searched, and the results are merged with duplicates removed. One bad phrasing no longer sinks retrieval.

**3. HyDE (Hypothetical Document Embeddings).** Questions and answers are worded differently, so a question's vector can sit far from its answer's. HyDE asks the LLM to write a short **fake answer** first, then embeds that. The fake answer is shaped like a real answer chunk, so it lands among them, and its nearest neighbours are the real answers. Its facts may be wrong; it is only used to search and is never shown to the user.

**The cost.** Each technique adds an LLM call before retrieval: more latency and cost, and a rewrite can drift from what the user meant. Measure retrieval quality with and without it on real questions.

> "The user's message is often a bad search query, so an LLM rewrites it first: a standalone question from chat history, several focused queries whose results are merged, or HyDE, a fake answer whose embedding lands near real answers. Each adds an LLM call, so I measure the gain."
