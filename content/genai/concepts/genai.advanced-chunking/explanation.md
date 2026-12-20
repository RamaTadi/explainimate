Chunk size forces a trade-off: **small chunks match a question precisely, but big chunks give the model enough context to answer.** Two techniques get both.

Why care: "small chunks to retrieve, big chunks to read: how?" and "what is contextual retrieval?" are senior RAG questions.

**1. Parent-document retrieval: search small, read big.**

Split each document twice. Large **parent** chunks are whole sections. Small **child** chunks are a sentence or two, and each child stores its parent's id.

- Embed and search only the **children**, so the match is sharp.
- For each child found, send its **parent** to the model, so it reads the surrounding rules and exceptions.
- If two children share a parent, send that parent once.

```python
parents = {
    "leave": "Leave policy. New staff get 18 vacation days. "
             "Unused days carry over for one year.",
}
children = [
    {"id": "c1", "parent": "leave", "text": "New staff get 18 vacation days."},
    {"id": "c2", "parent": "leave", "text": "Unused days carry over for one year."},
]
hits = [children[0], children[1]]             # top-2 from vector search
ids = dict.fromkeys(h["parent"] for h in hits)  # unique, in rank order
context = [parents[p] for p in ids]
print(context)
# ['Leave policy. New staff get 18 vacation days. Unused days carry over for one year.']
```

The cost is longer prompts: every hit brings a whole section.

**2. Contextual chunks: give each chunk its context before embedding.**

A small chunk like "It is 18 days." does not say what "it" is, so its vector matches poorly. Fix it by **prepending a short blurb** to every chunk before embedding:

```text
From the ACME handbook, section Leave policy, about vacation for new staff.
It is 18 days.
```

The blurb can be cheap, the document title plus the heading path, or written by an LLM that reads the whole document and describes where the chunk fits. This idea is often called **contextual retrieval**. Its cost is one extra LLM call per chunk at indexing time, repeated when documents change.

**Combine them**: contextual children for precise search, parents for reading. As always, keep a change only if a retrieval test set shows that the right passage is found more often.

> "I search small chunks and send their parent section to the model, deduplicating parents, so matching is precise and the model still gets context. I also prepend a short context blurb to each chunk before embedding so terse chunks stay findable. Both cost tokens, so I verify the gain on a retrieval test set."
