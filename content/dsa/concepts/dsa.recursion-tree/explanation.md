A **recursion tree** is a drawing of every call a recursive function makes. Each call is a node, and the calls it makes are its children. It turns "how much work does this do?" into "how many nodes are in the tree?".

Why care: "draw the call tree for fib(5)" and "why is naive Fibonacci slow?" are classic fresher questions, and the tree is the tool that answers both.

**Example.** The Fibonacci numbers are 0, 1, 1, 2, 3, 5, …: each is the sum of the two before it.

```python
def fib(n):
    if n < 2:              # base cases: fib(0) = 0, fib(1) = 1
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(5))   # 5
```

**Drawing the tree.** `fib(5)` calls `fib(4)` and `fib(3)`. `fib(4)` calls `fib(3)` and `fib(2)`. Keep going until every branch ends in a base case, `fib(1)` or `fib(0)`, which returns without calling anything. Those are the leaves.

**What the tree reveals.** Count the nodes: **15 calls**, but only 6 different inputs (0 to 5). The same sub-problems appear again and again:

| call | times computed |
|---|---|
| fib(3) | 2 |
| fib(2) | 3 |
| fib(1) | 5 |
| fib(0) | 3 |

The function never remembers an answer, so every repeat redoes its whole subtree. That is **repeated work**.

**Why it explodes.** Every non-base call branches into two more, so each extra level of the tree roughly doubles the number of calls. The total grows **exponentially** with n: fib(10) makes 177 calls, fib(30) about 2.7 million. That is why naive Fibonacci becomes painfully slow around n = 35.

**The fix it points to.** If the tree shows the same node many times, remember each answer the first time you compute it and look it up afterwards. Then each input is computed once, n + 1 calls in total. That idea, reusing answers to repeated sub-problems, is the start of dynamic programming.

> "A recursion tree has one node per call. For naive fib(5) it has 15 nodes but only 6 distinct inputs: fib(3) twice, fib(2) three times. Each call branches in two, so the work grows exponentially; remembering answers makes it linear."
