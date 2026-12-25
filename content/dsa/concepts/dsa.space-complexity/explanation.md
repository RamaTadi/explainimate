**Space complexity** describes how much memory an algorithm needs as its input size `n` grows. It uses Big-O, exactly like time complexity, but counts memory instead of steps.

Why care: "what is the space complexity?" is the second half of almost every complexity question, and a faster solution often pays for its speed with memory.

**Two ways to double every number:**

```python
a = [3, 1, 4, 1, 5]

# 1. in place: overwrite each item
for i in range(len(a)):
    a[i] = a[i] * 2          # extra memory: just i

# 2. build a copy
b = []
for x in a:
    b.append(x * 2)          # extra memory: a whole new list
```

Both give `[6, 2, 8, 2, 10]` and both take O(n) time. Their memory use is different.

**Count the extra boxes.** Version 1 only needs one variable, `i`. With 5 items or 5 million, it is still one variable, so it uses **O(1)** extra space, called **constant space**. Version 2 creates one new box in `b` for every input item. Double the input and `b` doubles, so it uses **O(n)** extra space.

**Auxiliary space.** The memory beyond the input is called **auxiliary space**. Total space also counts the input itself, which is already O(n). When interviewers ask for space complexity they almost always mean auxiliary space, so say which one you mean. Working **in place** means changing the input directly with only O(1) extra memory.

**Recursion uses space too.** A recursive function (one that calls itself) keeps every unfinished call in memory until it returns. Each call waits on a pile called the **call stack**.

```python
def total(a, i=0):
    if i == len(a):
        return 0
    return a[i] + total(a, i + 1)
```

For 5 items there are 6 calls waiting at the deepest point: `n + 1` in general, so **O(n)** space, even though no list is ever created.

**The trade-off.** Extra memory often buys speed, for example storing seen items in a set to avoid a second loop. Stating both time and space shows you see that trade.

> "Space complexity is how memory grows with input size. I usually report auxiliary space, the extra beyond the input: updating in place with a few variables is O(1), building a new list of n items is O(n), and recursion n calls deep is also O(n)."
