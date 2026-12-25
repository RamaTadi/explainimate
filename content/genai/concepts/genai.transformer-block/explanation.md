A **transformer block** is the repeating unit of an LLM (large language model): one attention step followed by one feed-forward step. A model is mostly a tall stack of identical-shaped blocks.

Why care: "Walk through one forward pass of a transformer" is a classic interview question, and the answer is this stack.

**Before the first block.** The input "The cat sat on the" is split into 5 tokens. Each token id is looked up in an embedding table and a position signal is added. Now there are 5 vectors, each a list of d numbers (d is the model width, for example 768).

**Inside one block** there are two sublayers:

1. **Attention**: each token's vector gathers information from itself and the earlier tokens. This is the only place tokens talk to each other.
2. **Feed-forward**: a small neural network processes each token's vector **on its own**, with the same weights for every token.

Each sublayer first normalises its input (layer norm) and then **adds** its result back to the input (the residual connection). So a block nudges the vectors rather than replacing them.

```python
# sketch of a decoder-only forward pass
x = embed(tokens) + positions        # 5 vectors of d numbers
for block in blocks:                 # N blocks, each with its own weights
    x = x + block.attention(norm(x))
    x = x + block.feed_forward(norm(x))
logits = output_layer(norm(x[-1]))   # one score per vocabulary token
```

**Why stacking works.** A block takes 5 vectors of d numbers and returns 5 vectors of d numbers: the **same shape**. So its output can go straight into the next block. Small models stack around a dozen blocks, large ones close to a hundred. Each block has its own weights, and every pass refines the vectors with more context.

**At the top.** After the last block, the vector of the last token goes through the output layer, which gives one logit per vocabulary token. Softmax turns these into probabilities and the model picks the next token, "mat". The new token is appended and the forward pass runs again.

> Tokens become vectors (embedding plus position), then pass through N stacked blocks. Each block is attention, where tokens share information, then a per-token feed-forward network, each with a norm and a residual add. The last token's final vector becomes the next-token logits.
