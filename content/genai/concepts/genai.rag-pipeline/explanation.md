A **RAG pipeline** is the chain of steps that turns a pile of documents into answers. It has two phases: **indexing**, done once ahead of time, and **querying**, done for every question.

Why care: "walk me through a RAG pipeline" is the most common applied GenAI design question. Knowing the stages also tells you where to look when an answer is wrong.

**Phase 1: indexing (offline).** Run it once, then again when documents change.

1. **Load**: read PDFs, web pages and other files into clean text, keeping metadata such as the file name and page.
2. **Chunk**: split the text into small passages, called **chunks**, each about one topic.
3. **Embed**: turn each chunk into a vector with an embedding model.
4. **Store**: save every vector with its chunk text and an id in a **vector database**, a store built to find the nearest vectors quickly.

**Phase 2: querying (online).** For every question:

1. **Embed the question** with the *same* embedding model, so it lands in the same space as the chunks.
2. **Retrieve** the **top-k** chunks: the k stored vectors nearest to the question vector, for example k = 3.
3. **Build the prompt**: an instruction to answer from the context, the numbered chunks, then the question.
4. **Generate**: the LLM writes the answer and cites the chunk numbers it used.

A sketch (each function stands for one stage):

```python
# indexing: once, ahead of time
chunks = chunk(load("handbook.pdf"))
store.add([embed(c) for c in chunks], chunks)

# querying: for every question
top = store.search(embed(question), k=3)
answer = llm(build_prompt(top, question))
```

**Why two phases?** The expensive work, embedding thousands of chunks, happens once. Each question then costs one small embedding, one fast search and one LLM call.

**Every stage is a knob and a failure point.** Messy loading, chunks that cut ideas in half, a weak embedding model, a k that is too small, or a prompt the model ignores each break the answer in a different way. Debug stage by stage: first check whether the right chunk was retrieved.

> "Indexing: load, chunk, embed, store, done ahead of time. Querying: embed the question with the same model, retrieve the top-k nearest chunks, put them in the prompt and generate an answer with citations. Each stage can be tuned and debugged on its own."
