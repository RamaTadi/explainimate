A transformer block is more than attention. Each block also has a **feed-forward network**, **residual connections** and **layer norm**. Together they let a model stack dozens of blocks and still train.

Why care: "What is a residual connection for?" and "What does the feed-forward layer do?" come right after attention in interviews.

**Feed-forward network (FFN).** A small two-layer network applied to **each token's vector on its own**, with the same weights for every token:

1. Expand: multiply by a weight matrix to a wider vector, typically about 4 times wider.
2. Activate: a non-linear function that keeps useful positive signals and squashes the rest (ReLU or a smooth relative of it).
3. Shrink: multiply back down to the original width.

Attention moves information **between** tokens; the FFN then works **within** each token on what it gathered. Most of a model's parameters sit in these FFN weights, and much of what it learned in training is stored there.

**Residual connection.** Each sublayer, attention or FFN, does not replace its input. Its output is **added** to the input:

```text
x       = [1.0, -0.5,  2.0, 0.3]
f(x)    = [0.2,  0.1, -0.4, 0.0]   the sublayer's change
x + f(x) = [1.2, -0.4,  1.6, 0.3]
```

So a sublayer only has to learn a *change*. If it has nothing useful to add, it can output values near zero and the token passes through untouched. The shortcut also gives gradients a direct path back through a deep stack, so early blocks still learn.

**Layer norm.** Adding block after block can make values drift large. Layer norm takes one token's vector and rescales it to mean 0 and spread 1, then applies a learned scale and shift. `[1.2, -0.4, 1.6, 0.3]` becomes about `[0.67, -1.38, 1.19, -0.48]`. Each token is normalised on its own, so it works the same for any batch size.

**How they fit.** Most current LLMs normalise *before* each sublayer:

```text
x = x + Attention(LayerNorm(x))
x = x + FFN(LayerNorm(x))
```

That pair of lines is one block.

> "In each block, attention mixes information across tokens, then a feed-forward network processes each token on its own. Residual connections add each sublayer's input back so it learns a change and gradients flow; layer norm keeps each token's values on a stable scale."
