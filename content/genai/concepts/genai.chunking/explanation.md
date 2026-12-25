**Chunking** means splitting each document into small passages, called **chunks**, before embedding them. In a RAG system the chunk is the unit that gets embedded, stored, retrieved and pasted into the prompt.

Why care: "what is chunking and why?" and "how do you pick chunk size?" are the first questions in any RAG interview, and chunk size quietly decides retrieval quality.

**Why not embed the whole document?** An embedding squeezes a text into one vector. A 40-page handbook as one vector is a blur of every topic, so it matches no question well. Small pieces also fit in the **context window** and let the answer cite an exact passage.

**The simplest chunker** cuts every N words:

```python
def chunk_words(text, size):
    words = text.split()
    return [" ".join(words[i:i + size]) for i in range(0, len(words), size)]

doc = "New staff get 18 vacation days. Unused days carry over. Laptops are issued on day one."
for c in chunk_words(doc, 6):
    print(c)
# New staff get 18 vacation days.
# Unused days carry over. Laptops are
# issued on day one.
```

Notice the last cut: "Laptops are | issued on day one" splits a sentence in two. Real chunkers prefer to cut at paragraph or sentence boundaries.

**Size is the trade-off.**

- **Too small**: a chunk such as "It is 18 days." has lost its context. Its vector does not say *what* is 18 days, so the question "vacation days for new staff?" matches it weakly. Even if retrieved, the model cannot use it.
- **Too large**: a chunk covering vacation, pensions and laptops gets one vector that **averages** all three topics. Its similarity to a vacation question is diluted, and it fills the prompt with text the model must ignore.
- **About right**: one self-contained idea, often a paragraph or a few hundred tokens.

**How to choose.** There is no universal best size. Start near a paragraph, cut at natural boundaries, then measure: collect real questions with known answer passages and check how often the right chunk lands in the top results for each size.

A related trick, **overlap**, repeats a little text between neighbouring chunks so a cut sentence survives whole in one of them.

> "Chunking splits documents into passages that are embedded and retrieved one by one. Too small loses context; too large blends topics into one vector and dilutes the match. I start near a paragraph, cut at natural boundaries and tune the size on real questions."
