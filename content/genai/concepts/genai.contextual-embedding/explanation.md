A **static embedding** gives each word one fixed vector, whatever sentence it is in. A **contextual embedding** gives a word a vector that depends on the words around it.

Why care: "how can the word bank get different vectors?" and "Word2Vec vs transformer embeddings?" are classic questions. The answer explains why modern models handle words with several meanings.

**The problem with one vector per word.** Read these two sentences:

```text
1. She sat on the river bank.
2. He got a loan from the bank.
```

Same word, two meanings. A static embedding table, as in Word2Vec, stores one row for "bank". Both sentences look up that same row, so both get the **same vector**. Training saw "bank" next to water words and money words, so its one vector ends up as a blend, halfway between the two groups and close to neither.

**How contextual embeddings fix it.** A transformer, the architecture behind LLMs, processes the whole sentence at once. It still starts with the static lookup. Then each of its layers updates every token's vector using information from the other tokens in the sentence. The mechanism that picks which words to use is called **attention**; it gets its own lessons.

After the layers:

- "bank" in sentence 1 has absorbed "river" and moves toward water, shore, river.
- "bank" in sentence 2 has absorbed "loan" and moves toward money, cash, loan.

```text
                   static        contextual
bank (river)       [4.6, 4.8]    [2.6, 6.9]
bank (loan)        [4.6, 4.8]    [7.2, 3.2]     (2 numbers, illustrative)
```

One word, two occurrences, two different vectors. The word's meaning is now resolved by its context.

**The trade-off.**

- **Static**: one table lookup, cheap and reusable, but blind to context.
- **Contextual**: you must run the model on the whole text to get the vectors, but each word's vector reflects how it is used here.

LLMs and modern text embedding models use contextual vectors. Static ones survive where speed matters more than nuance.

> "A static embedding such as Word2Vec gives a word one vector everywhere. A transformer starts from that lookup, then its layers mix in the surrounding words, so 'bank' near 'river' and 'bank' near 'loan' end up with different, contextual vectors."
