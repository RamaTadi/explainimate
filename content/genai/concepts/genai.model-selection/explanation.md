Choosing a model means picking **the smallest, cheapest model that is good enough for your task**, not the best model in general.

Why care: "Would you use a small or a large model for this task?" tests whether you think about quality, cost and speed together, which is what real projects need.

**The trade-off.** Models come in sizes, measured by their parameter count. A bigger model is usually more capable. But it costs more per token, it answers more slowly, and that cost repeats on every request.

| model (illustrative) | quality on your test set | cost per request | speed |
|---|---|---|---|
| small | 70% | 1× | fast |
| medium | 82% | 5× | medium |
| large | 90% | 25× | slow |

**Different tasks need different bars.**
- Sorting support tickets into five labels might need 65%: the **small** model is enough.
- Answering questions from retrieved documents might need 80%: the **medium** model.
- A multi-step coding agent might need 88%: only the **large** model.

Paying for the large model on the ticket task buys quality nobody needs, at 25 times the cost.

```python
small, large = 1, 25            # relative cost per request (illustrative)
print(1 - small / large)        # 0.96: the share of the task's cost saved
```

**How to choose, step by step.**
1. Write down what "good enough" means: a **test set** of real examples from your task, a pass rate to beat, and the speed the product needs. A live chat needs a fast first word; an overnight batch job does not.
2. Run the strongest model first to see what quality is possible at all.
3. Step down to smaller models until quality drops below the bar. Keep the cheapest one that still passes.
4. Re-check when models, prompts or traffic change.

Many apps also **route**: easy requests go to a small model and only the hard ones go to a large one.

> I pick the smallest model that clears the quality bar on a test set of real examples, within the latency the product needs. Simple tasks like classification often need only a small model; complex multi-step reasoning may need the largest.
