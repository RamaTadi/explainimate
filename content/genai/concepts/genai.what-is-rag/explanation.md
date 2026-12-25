**RAG (retrieval-augmented generation)** means: before the model answers, look up the relevant facts in your own documents and paste them into the prompt. The model then answers from what it was just given, not only from memory.

Why care: "what is RAG and why use it?" is the most common applied GenAI question, and most company chatbots are built this way.

**The problem it solves.** An LLM only knows its training data. That data stops at a cutoff date and never included your private documents. Ask "How many vacation days do new employees get?" and the model can only guess a typical number. A confident wrong guess is a **hallucination**.

**The three words of the name.**

1. **Retrieve**: search a store of your documents for the few passages closest to the question. The search usually compares **embeddings**, so it finds passages with the same meaning even when the words differ.
2. **Augment**: paste those passages into the prompt, above the question.
3. **Generate**: the LLM writes the answer, now with the facts in front of it.

A sketch of the idea (`search` and `llm` stand for your retriever and your model):

```python
question = "How many vacation days do new staff get?"
passages = search(documents, question, k=2)  # retrieve
context = "\n".join(passages)
prompt = f"Context:\n{context}\n\nQuestion: {question}"  # augment
answer = llm(prompt)                          # generate
```

**Why it works well.**

- **Private and fresh knowledge.** When the policy changes, you edit the document. The next question retrieves the new text; no retraining.
- **Citations.** The answer can point to the passage it used, so a person can check it.
- **Only what fits.** The **context window** is limited and every token costs money, so you send the two or three relevant passages, not the whole handbook.

RAG reduces hallucination but does not remove it: if the search returns the wrong passage, the model answers from the wrong facts.

> "RAG retrieves the passages most relevant to a question from your documents, puts them in the prompt, and has the model answer from them. It gives the model private, up-to-date facts with citations, without retraining; you just update the documents."
