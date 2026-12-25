An LLM learns from each wrong prediction through one loss, **cross-entropy**, and its gradient has a strikingly simple form: **probability minus target**.

Why care: "What is cross-entropy over a vocabulary?" and "How does a model learn from a wrong prediction?" are common follow-ups to "what is pretraining?".

**From scores to probabilities.** For each position, the model outputs one raw score per token in its vocabulary (the list of all tokens it knows). These scores are called **logits**. Softmax turns them into probabilities that sum to 1. With a tiny four-token vocabulary (illustrative numbers):

```text
token     floor   mat    sofa   moon
logit     2.0     1.5    0.5    -1.0
prob      0.53    0.32   0.12   0.03
target    0       1      0      0      # the true next token is "mat"
```

**The loss.** The target is **one-hot**: 1 for the true token, 0 for the rest. Cross-entropy is `−Σ target × log(prob)`. Every term with a 0 target vanishes, so it is just:

```text
loss = −log p(mat) = −log 0.32 ≈ 1.13
```

A confident correct answer costs little (`p = 0.9` gives 0.11). A confident wrong one costs a lot: if the true token got only `p = 0.01`, the loss is 4.61.

**The gradient.** The slope of this loss with respect to each logit is `prob − target`:

```text
floor +0.53    mat −0.68    sofa +0.12    moon +0.03
```

Gradient descent moves against the slope. So the true token's logit goes **up**, and every wrong token's logit goes **down** in proportion to the probability it took. The confident wrong guess, "floor", is pushed down the most. After one illustrative step, "mat" rises to 0.59 and the loss falls to 0.53.

**From logits to weights.** The logits are not stored; they are computed from the weights. Backpropagation carries these logit gradients back through the network to every weight. Real training averages the loss over every position of many sequences at once (a batch) before each update.

> LLMs train with cross-entropy: softmax turns logits into probabilities, and the loss is −log of the true token's probability. Its gradient on each logit is probability minus target, so the true token is pushed up and wrong tokens down in proportion to their probability; backpropagation carries this to every weight.
