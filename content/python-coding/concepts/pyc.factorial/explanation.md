**Problem.** The **factorial** of n, written n!, is the product of all whole numbers from 1 to n. Compute it with a loop and with recursion (a function that calls itself).

| n | expected output |
|---|---|
| `5` | `120` (5 × 4 × 3 × 2 × 1) |
| `0` | `1` (by definition) |

```python
def fact_loop(n):
    result = 1
    for k in range(2, n + 1):
        result *= k
    return result

def fact_rec(n):
    if n <= 1:
        return 1
    return n * fact_rec(n - 1)

print(fact_loop(5), fact_rec(5))   # 120 120
```

**The loop.** Start `result` at 1 and multiply it by 2, 3, 4 and 5 in turn. It keeps one running value, however big n is. For `n = 0` the loop never runs, so the answer is 1, which is correct.

**The recursion.** 5! is just 5 × 4!. So `fact_rec(5)` asks for `fact_rec(4)`, which asks for `fact_rec(3)`, and so on. The **base case**, `n <= 1`, answers 1 without another call. Then each waiting call does its multiplication and hands the result back.

**Which one is better?** Both do about n multiplications. The recursive version also keeps n unfinished calls waiting in memory, while the loop keeps none.

**Trap: large n.** Python limits how many calls may wait at once (about 1,000 by default). `fact_rec(5000)` stops with a `RecursionError`, while `fact_loop(5000)` works. In real code, use the loop or the ready-made `math.factorial`.

**Listed in public interview-prep sources:** Infosys; data analyst roles. Sources: [internshala.com](https://internshala.com/blog/?p=25981), [educative.io](https://www.educative.io/blog/infosys-coding-interview-questions).

> "The loop multiplies 2 up to n into one running result. The recursive version returns n times the factorial of n minus 1, with 1 as the base case. Both take n steps, but recursion also holds n waiting calls, so for large n I use the loop."
