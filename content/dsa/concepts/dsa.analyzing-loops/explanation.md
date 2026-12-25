To find the time complexity of code with loops, **count how many times the innermost body runs** as the input size `n` grows. Loops one after another **add**; a loop inside a loop **multiplies**.

Why care: "what is the complexity of two nested loops?" and "two loops in a row versus nested: what changes?" are the most common first complexity questions.

**One loop.** The body runs once per item:

```python
for i in range(n):
    work()          # runs n times  -> O(n)
```

**Two loops, one after the other.** Each runs the body `n` times, so the total is `n + n = 2n`. Drop the constant: still **O(n)**.

```python
for i in range(n):
    work()          # n times
for j in range(n):
    work()          # n more times -> 2n -> O(n)
```

**A loop inside a loop.** For **each** of the `n` outer iterations, the inner loop runs all `n` of its iterations. Picture an `n × n` grid with one square per run of `work()`. With `n = 4` that is 16 squares.

```python
for i in range(n):
    for j in range(n):
        work()      # n * n times -> O(n²)
```

So sequential pieces add, and nested pieces multiply. Then keep the biggest term and drop constants, as Big-O always does.

**One level deeper: a shrinking inner loop.** If the inner loop only goes up to `i`, it runs 0, 1, 2, then 3 times for `n = 4`: 6 runs in total, about half the grid. In general that is `n(n - 1) / 2`, which is still **O(n²)**: halving is just a constant factor.

```python
for i in range(n):
    for j in range(i):
        work()      # n(n-1)/2 times -> still O(n²)
```

**The habit to keep.** Count how often the body actually runs, not how many `for` keywords you see. A loop that runs a fixed number of times, like `for k in range(3)`, adds only a constant factor. Later patterns, such as two pointers, have a loop inside a loop yet stay O(n), because the inner pointer never goes back.

> "I count how many times the innermost body runs. Loops one after another add, so two passes are 2n, which is O(n). Nested loops multiply, so n times n is O(n²), and an inner loop up to i is still n(n−1)/2, O(n²)."
