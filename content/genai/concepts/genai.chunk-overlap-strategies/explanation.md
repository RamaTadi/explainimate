Chunk size is one choice; **where you cut** is the other. This lesson covers **overlap**, which rescues sentences cut in half, and three ways to choose boundaries.

Why care: "why overlap chunks?" and "fixed-size vs semantic chunking?" are standard RAG follow-ups. The right answer is a trade-off, not a winner.

**The problem: a cut mid-sentence.** Fixed-size chunks of 8 words split this text badly:

```text
chunk 1: New staff get 18 vacation days. Unused days
chunk 2: carry over. Laptops are issued on day one.
```

"Unused days carry over" now lives in neither chunk, so a question about carry-over matches neither well.

**Overlap.** Start each chunk a few words *before* the previous one ended, so neighbours share some text:

```python
def chunk_overlap(text, size, overlap):
    words = text.split()
    step = size - overlap
    last = max(len(words) - overlap, 1)
    return [" ".join(words[i:i + size])
            for i in range(0, last, step)]

doc = "New staff get 18 vacation days. Unused days carry over. Laptops are issued on day one."
for c in chunk_overlap(doc, 8, 3):
    print(c)
# New staff get 18 vacation days. Unused days
# days. Unused days carry over. Laptops are issued
# Laptops are issued on day one.
```

The cut sentence now appears whole in chunk 2. The cost: duplicated text, more vectors to store, and near-identical chunks that can fill the top results. A small overlap, around a tenth of the chunk, is a common starting point.

**Three ways to choose the boundaries.**

- **Fixed-size**: every N words or tokens. Simple and fast, but blind to meaning; use it with overlap.
- **Structure-aware**: split on headings first, then paragraphs, then sentences, packing pieces up to the size limit. It follows the author's own structure and is the usual default.
- **Semantic**: embed every sentence and start a new chunk where neighbouring sentences stop being similar, meaning the topic changed. It is topic-aware, but needs an embedding per sentence, gives uneven sizes and is not always better.

Choose by measuring: run real questions with known answer passages against each strategy and keep the one that finds the right chunk most often.

> "Overlap repeats a few words between neighbouring chunks so a sentence cut at a boundary survives whole, at the cost of duplicates. Fixed-size is simple but slices sentences, structure-aware follows headings and paragraphs, semantic cuts where the topic shifts. I pick by measuring retrieval."
