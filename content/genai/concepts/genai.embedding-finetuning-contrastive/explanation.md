**Contrastive fine-tuning** retrains an embedding model so that a question lands next to the passage that answers it, and away from passages that only look related.

Why care: a general-purpose model can retrieve the wrong document in a specialised domain, and no prompt can fix retrieval it never got right.

**Example.** An internal IT help search, scored with a general model (illustrative):

```text
query: "laptop won't join office wifi"
  renew your network certificate   0.41   ← the right answer
  guest network access rules       0.58   ← looks similar, wrong
```

**How the training works.**

1. Collect **pairs**: a query and the passage that answers it. Search logs, FAQ pages and support tickets are common sources.
2. Put a batch of pairs through the model and score every query against every passage. The right passage for each query is a **positive**; the other passages in the batch are **negatives**, at no extra cost.
3. The **contrastive loss** turns each query's row of scores into probabilities with softmax, then penalises a low probability on the positive. Here the right passage gets only 0.15, so the loss is high.
4. Gradient descent nudges the model's weights: positives move closer, negatives move apart. After training, the right passage scores 0.82 and wins.

**Hard negatives.** A negative that is already far away, such as "how to expense a taxi", teaches almost nothing, because the loss is already low for it. A **hard negative** looks similar but is wrong, like "guest network rules". It takes most of the probability, so it produces most of the learning signal. Mining hard negatives, for example the top wrong results from your current search, is what teaches fine distinctions.

**When to fine-tune.**
- Measure first: off-the-shelf models retrieve poorly on a test set of your own queries.
- Your domain has jargon, product codes or meanings that general text rarely uses.
- You have hundreds to thousands of real query-passage pairs.

Then measure again on held-out queries the model never trained on. Remember to re-embed every stored document with the new model, since old and new vectors are not comparable.

> "Contrastive fine-tuning trains on query-passage pairs: the right pair is pulled together, other passages in the batch are pushed apart. Hard negatives, wrong passages that look right, carry most of the signal. I do it only when retrieval measurably fails on my domain."
