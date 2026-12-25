Models need numbers, but text is words. The simplest fix is to **count words**. **Bag of words** turns each document into a row of word counts; **TF-IDF** then reweights those counts so that words appearing everywhere stop dominating.

Why care: "what is TF-IDF?" and "what are the limits of bag of words?" are common interview questions, and TF-IDF is still a strong baseline for spam and topic classification.

**Example.** Three short documents:

```text
d1: the cat chased the dog
d2: the dog chased the cat
d3: the bird slept

        the  cat  dog  chased  bird  slept
d1       2    1    1    1       0     0
d2       2    1    1    1       0     0
d3       1    0    0    0       1     1
```

**Bag of words.** Collect every distinct word, the **vocabulary**, and make one column per word. Each document becomes a row of counts. Word order is thrown away, as if the words were shaken in a bag.

**The problem with raw counts.** "the" has the biggest counts, yet it tells you nothing about what a document is about. It appears in every document.

**TF-IDF** fixes this. It multiplies two parts:
- **TF**, term frequency: how often the word appears in this document (the count above).
- **IDF**, inverse document frequency: `log(number of documents / documents containing the word)`. A word in every document gets `log(3/3) = 0`. A word in only one gets `log(3/1) ≈ 1.10`.

```text
TF-IDF for d1:  the 0   cat 0.41   dog 0.41   chased 0.41
TF-IDF for d3:  the 0   bird 1.10  slept 1.10
```

So a word scores high when it is **frequent in this document but rare across the collection**: exactly the words that make a document distinctive. (Libraries add small smoothing terms, but the idea is the same.)

**Limitations of both.**
- **Order is lost.** d1 and d2 mean opposite things, yet their rows are identical.
- **Meaning is lost.** "car" and "automobile" are unrelated columns.
- **Huge, sparse rows.** A real vocabulary has tens of thousands of words, so each row is long and almost all zeros.

Word embeddings and neural models address order and meaning; TF-IDF remains the fast first baseline.

> "Bag of words makes one count column per vocabulary word and ignores order. TF-IDF multiplies each count by log(documents / documents containing the word), so common words shrink and distinctive ones stand out. Both lose word order and meaning."
