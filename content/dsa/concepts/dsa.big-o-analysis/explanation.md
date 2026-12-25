**Big-O** is a way to describe how much work an algorithm does as its input gets bigger. An **algorithm** is just a step-by-step recipe a program follows. We count its basic steps and ask: when the input size `n` grows, how fast does that count grow?

Why care: every coding interview ends with "what is the time complexity?", and Big-O is the language for the answer.

**Count the steps.** This function adds up a list:

```python
def total(nums):
    s = 0            # 1 step
    for x in nums:
        s += x       # 1 step per item: n steps
    return s         # 1 step
```

For a list of `n` items it does `n + 2` steps. With 4 items that is 6 steps; with 1,000 items, 1,002. A **step** is any small action that takes about the same time each time, like an addition or a comparison.

**Keep the shape, drop the details.** Another version might do 3 steps per item plus 5 setup steps: `3n + 5`. On a chart both are straight lines. Double `n` and either count roughly doubles. That shared shape is what Big-O keeps:

- drop **constant factors**: `3n` becomes `n`
- drop **smaller terms**: `n + 2` becomes `n`

Both functions are **O(n)**, read "order n", also called **linear time**.

**Why constants don't matter.** Compare `100n` steps with `n²` steps (n squared). For small inputs `n²` is cheaper: at `n = 10` it is 100 steps against 1,000. But at `n = 100` they tie at 10,000, and after that `n²` pulls away forever. At `n = 200` it is 40,000 against 20,000. A constant can only shift where the curves cross; the faster-growing shape always wins in the end. Big-O cares about large inputs, because that is where slow algorithms hurt.

**What Big-O is.** O(f(n)) is an **upper bound on growth**: for large enough `n`, the step count stays below some constant times f(n). In everyday use it names the fastest-growing term of the count.

> "Big-O describes how an algorithm's step count grows with input size n. I count the steps, keep the fastest-growing term and drop constants, so 3n + 5 is O(n). Constants are dropped because for large n the growth shape decides."
