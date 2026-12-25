For a fixed training budget, the best model is **not** the biggest one you can afford. **Compute-optimal** training splits the budget so the model size and the amount of training data grow **together**.

Why care: "Is a bigger model always better for a fixed budget?" is a common senior question, and the answer shapes how real models are sized.

**The budget equation.** Training compute is roughly

```text
C ≈ 6 × N × D        (N = parameters, D = training tokens)
```

Each training token costs about 6 arithmetic operations per parameter. So with C fixed, a bigger N forces a smaller D.

**Three ways to spend the same budget** (illustrative):

| parameters | tokens | tokens per parameter |
|---|---|---|
| 10 B | 2 B | 0.2 |
| 1 B | 20 B | 20 |
| 100 M | 200 B | 2,000 |

All three cost 1.2 × 10²⁰ operations. The 10B model is **undertrained**: it has room to learn far more but sees too little text. The 100M model sees plenty of text but is too small to absorb it. Plot loss against model size at this fixed budget and you get a **U-shaped curve** with a best point in the middle.

**The rule of thumb.** Large experiments found the best point keeps about **20 training tokens per parameter**. When the budget grows 10×, grow both the parameters and the tokens by about 3.2× (the square root of 10). Many earlier large models were oversized and undertrained: a model about 4× smaller, trained on about 4× more tokens, beat one with the same training compute.

**Training-optimal is not serving-optimal.** Compute-optimal minimises the cost of **training** to reach a given quality. But a deployed model runs on every request, and each generated token costs compute proportional to N. So when a model will serve millions of requests, teams often train a **smaller model on far more** than 20 tokens per parameter. They pay extra once, in training, to get a model that is cheaper and faster forever after.

> Training compute is about 6 × parameters × tokens, so a fixed budget trades size against data. Compute-optimal training grows both together, around 20 tokens per parameter; oversized models are undertrained. For heavy serving, smaller models trained on more tokens are often better overall.
