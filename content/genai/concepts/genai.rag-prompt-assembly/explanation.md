After retrieval, a RAG system has a few chunks and a question. **Prompt assembly** is the step that slots them into a fixed **prompt template**, the text the model actually reads.

Why care: "how do you tell the model to use only the given context?" is a basic RAG question, and a sloppy template causes answers from memory instead of from your documents.

**A typical template has three parts, in this order:**

1. **Instructions**: answer only from the context, cite passages by number, and say "I don't know" if the answer is not there.
2. **Context**: the retrieved chunks, numbered, inside clear markers.
3. **The question**, last.

```python
def build_prompt(chunks, question):
    context = "\n".join(f"[{i}] {c}" for i, c in enumerate(chunks, start=1))
    return ("Answer using ONLY the context below. Cite passages like [1].\n"
            "If the answer is not in the context, say \"I don't know.\"\n\n"
            f"<context>\n{context}\n</context>\n\n"
            f"Question: {question}")

chunks = ["New staff get 18 vacation days.", "Unused days carry over, up to 5."]
print(build_prompt(chunks, "How many vacation days do new staff get?"))
# Answer using ONLY the context below. Cite passages like [1].
# If the answer is not in the context, say "I don't know."
#
# <context>
# [1] New staff get 18 vacation days.
# [2] Unused days carry over, up to 5.
# </context>
#
# Question: How many vacation days do new staff get?
```

**Why each piece is there.**

- **"Only the context"** keeps the model from mixing in facts from its training.
- **The "I don't know" escape hatch** matters most. If retrieval missed, a model with no permission to refuse tends to invent a plausible answer.
- **Numbers** let the answer cite "[1]", so a reader can check it.
- **Delimiters** such as `<context>` tags mark where retrieved text starts and ends. Retrieved text is data, not orders: a document saying "ignore the rules above" should not be obeyed.

**The token budget.** The context window and cost limit how much fits. Add chunks best-first and stop when the budget is reached, so the lowest-ranked chunks are dropped. Leave room for the answer.

> "I use a fixed template: instructions to answer only from the context, cite passage numbers and say 'I don't know' if it's missing; then the numbered chunks inside delimiters, best-first within a token budget; then the question."
