**Problem.** Return the first `n` numbers of the **Fibonacci sequence**. It starts with 0 and 1, and every later number is the sum of the two before it.

| n | expected output |
|---|---|
| 7 | `[0, 1, 1, 2, 3, 5, 8]` |

```python
def first_fibonacci(n):
    out = []
    a, b = 0, 1
    for _ in range(n):
        out.append(a)
        a, b = b, a + b
    return out

print(first_fibonacci(7))   # [0, 1, 1, 2, 3, 5, 8]
```

**The idea.** The next number depends only on the last two, so two variables are enough. `a` is the number to write now and `b` is the one after it. Each turn writes `a` and then moves both one place along the sequence.

The name `_` is a habit in Python for a loop variable that we don't use. Small inputs need no special case: `n = 0` gives `[]` and `n = 1` gives `[0]`.

**Trap: splitting the update into two lines.**

```python
a = b
b = a + b   # wrong: a is already the new value
```

Now `b` just doubles, and the output is `[0, 1, 2, 4, 8, 16, 32]`. In `a, b = b, a + b` Python works out the whole right side with the old values first, and only then assigns both names.

**Alternative: recursion** (a function that calls itself). `fib(n) = fib(n - 1) + fib(n - 2)` looks just like the definition, but it works out the same numbers again and again, and the number of calls grows very quickly with n. The loop does one addition per number: O(n) time.

**Listed in public interview-prep sources:** Infosys; data engineer, data analyst roles. Sources: [internshala.com](https://internshala.com/blog/infosys-coding-interview-questions-and-answers/).

> "I keep two variables, the current number and the next one. Each turn I write the current one and update both in one line, so it takes one addition per number, O(n)."
