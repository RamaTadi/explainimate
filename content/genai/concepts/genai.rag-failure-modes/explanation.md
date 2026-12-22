A RAG answer can be wrong for four different reasons, one per stage of the pipeline. Finding *which* stage failed is most of the fix.

Why care: "the answer is wrong: is retrieval or generation at fault?" is the classic RAG debugging question, and interviewers want an ordered method, not "tune the prompt".

Example: the handbook says new staff get **18** vacation days, but the bot answers **15**.

**1. Not in the documents.** The fact was never indexed: the file was missing or out of date. Symptom: no chunk anywhere contains it. Fix: add the document, and make sure the bot can say "I don't know".

**2. Broken by loading or chunking.** The fact exists, but a table was flattened into gibberish, or a chunk boundary split "Leave for new staff:" from "18 days per year". Symptom: no single chunk holds the complete fact, so nothing matches the question well. Fix: better parsing, smarter boundaries, overlap.

**3. Retrieval miss.** A good chunk exists but ranks 9th while only the top 3 are kept. Symptom: the retrieved chunks lack the fact, yet searching the index for it finds it. Fix: larger k, hybrid search, query rewriting, a reranker.

**4. Ignored or misread context.** The right chunk *was* in the prompt, yet the model answered 15, from its training memory or from another passage. Long prompts with many chunks make this likelier. Symptom: the answer contradicts a retrieved chunk. Fix: a stricter prompt ("answer only from the context, cite, or say I don't know"), fewer and better chunks, or a stronger model.

**Debug in order, starting with the retrieved chunks.** Log them for every question, then ask:

- Is the answer in the source documents? If not: content gap.
- Is it intact in one chunk? If not: loading or chunking.
- Is that chunk in the top-k? If not: retrieval.
- Does the answer match it? If not: generation.

The first three are retrieval-side; only the last is generation. Tuning the prompt before checking retrieval is the most common wasted effort.

> "I look at the retrieved chunks first. If they lack the fact, it's retrieval-side: missing document, broken chunking, or a retrieval miss. If they contain it and the answer is still wrong, it's generation: the model ignored or misread the context."
