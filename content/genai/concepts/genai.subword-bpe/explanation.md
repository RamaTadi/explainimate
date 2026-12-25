**Subword tokenization** cuts text into pieces that sit between single characters and whole words. **BPE** (byte pair encoding) is the most common way to choose those pieces.

Why care: it explains why "tokenizer" might be two tokens, why a model can read words it never saw, and it is a standard interview question.

**Why not whole words or characters?** A whole-word vocabulary (the fixed list of every token the model knows) can never hold every word. Names, typos and new words would all become one "unknown" token. Single characters cover everything, but texts become very long, and longer inputs cost more compute. Subwords give the best of both.

**How BPE builds its vocabulary.** Take a large training text and split every word into characters. Then repeat:

1. Count every pair of neighbouring tokens.
2. Merge the most frequent pair into one new token.
3. Add it to the vocabulary.

A tiny illustrative run on the words `low ×5, lowest ×2, newer ×6, wider ×3`:

```text
start:    l o w | l o w e s t | n e w e r | w i d e r    (vocab: 10 letters)
merge 1:  e + r  -> er    (9 times: newer 6, wider 3)
merge 2:  l + o  -> lo    (7 times)
merge 3:  lo + w -> low   (7 times)
result:   low | low e s t | n e w er | w i d er          (72 tokens -> 49)
```

Real tokenizers keep merging until the vocabulary reaches a chosen size, often tens of thousands of tokens. The output is the vocabulary plus the **ordered list of merges**.

**Splitting new text.** To tokenize a word, start from its characters and apply the merges in the order they were learned. The unseen word "lower" becomes `l o w e r` → `l o w er` → `lo w er` → `low er`: two known tokens, not an unknown marker. Common words end up as a single token; rare words break into a few familiar pieces.

The tokenizer is trained once, before the model, and then stays fixed.

> "BPE starts from characters and repeatedly merges the most frequent neighbouring pair into a new token until the vocabulary hits a target size. Common words become one token, rare or new words split into known subword pieces."
