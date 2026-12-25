**Positional encoding** adds information about *where* each token sits in the text to the token's vector, because self-attention on its own cannot see word order.

Why care: "Why does a transformer need position information?" is a common interview question, and the answer shows you really understand what attention computes.

**The problem.** These two sentences use the same three words and mean opposite things:

```text
dog bites man
man bites dog
```

In self-attention, each token's output is a weighted mix of all the token vectors, and the weights come only from comparing vector contents. Nothing in that calculation says which token came first. Swap two tokens and the grid of scores just swaps rows and columns, so **every token gets exactly the same output vector** in both sentences. To the model, both are just the same bag of words.

**The fix: add a position vector.** Before the first attention layer, each token's embedding gets a second vector added to it, one that depends only on its position:

```text
input at position i = embedding(token) + position_vector(i)
```

Now "dog" at position 0 and "dog" at position 2 are different vectors, so the scores, the weights and the outputs differ.

**Where position vectors come from.** Two common recipes:

1. **Learned**: a table with one trainable vector per position, trained with the rest of the model.
2. **Fixed waves**: each number in the position vector is read off a sine or cosine wave, and each pair of numbers uses a wave of a different speed. Fast waves change a lot between neighbouring positions, slow waves change little. Together they give every position its own pattern, and nearby positions get similar patterns.

**The limit.** Either way, the model only sees positions up to the longest text it was trained on. Positions beyond that produce patterns it has never seen, and quality drops. Many current LLMs instead rotate queries and keys by an angle that depends on position, so attention sees relative distance; that is the next idea.

> "Self-attention is order-blind: it treats tokens as a set, so permuting them just permutes the outputs. Positional encoding adds a position-dependent vector, learned or sinusoidal, to each token embedding so the model can tell 'dog bites man' from 'man bites dog'."
