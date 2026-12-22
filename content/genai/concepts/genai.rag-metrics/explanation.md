A RAG system (retrieval-augmented generation: fetch text chunks, then let the model answer from them) can fail in the **retriever** or in the **generator**. So you score each half separately, with four metrics.

Why care: "What metrics would you use for a RAG system?" is a standard interview question, and a single "accuracy" number cannot tell you what to fix.

**An example.** Question: "How long do I have to return shoes, and is return shipping free?" The retriever fetches 4 chunks. The model answers: "You have 30 days, and return shipping costs $5."

**Retriever metrics** (they reuse precision and recall):

- **Context precision**: of the chunks retrieved, the share that are relevant. Here 2 of 4 are relevant, so 0.5. Low precision means noise that can distract the model.
- **Context recall**: of the facts needed to answer, the share found in the chunks. The 30-day rule was retrieved; the free-shipping rule was not. So 1 of 2, or 0.5. Low recall means the answer cannot be right, however good the model is.

**Generator metrics:**

- **Faithfulness** (also called groundedness): of the claims in the answer, the share supported by the retrieved context. "30 days" is supported; "costs $5" appears nowhere. So 1 of 2, or 0.5. Low faithfulness means the model is making things up.
- **Answer relevance**: does the answer address the question that was asked? This one does, both parts. An answer can be fully faithful and still useless, for example quoting store opening hours.

**How they are measured.** A judge model (an LLM asked to grade) splits the answer into claims and checks each against the chunks. Faithfulness and answer relevance need no reference answer. Context recall needs one, written by a person, so you know which facts were required.

**Reading the scores.** Low context recall: fix retrieval (chunking, search, more chunks). Good context but low faithfulness: fix generation (tell the model to answer only from the context and say when the answer is missing). Note that faithful is not the same as correct: a faithful answer built on a wrong chunk is still wrong.

> I evaluate retrieval and generation separately. Context precision and recall tell me whether the right chunks were fetched; faithfulness tells me whether every claim is backed by those chunks, and answer relevance whether it answers the question. The weak metric points to the part to fix.
