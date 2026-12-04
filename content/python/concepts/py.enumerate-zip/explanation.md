Two built-in helpers make loops cleaner. **`enumerate`** gives you each item **together with its position**. **`zip`** walks **several sequences side by side**, giving you the items at the same position together.

```python
names = ["Ada", "Bo", "Cy"]
for i, name in enumerate(names):
    print(i, name)          # 0 Ada / 1 Bo / 2 Cy

scores = [90, 75]
for name, score in zip(names, scores):
    print(name, score)      # Ada 90 / Bo 75   (Cy is dropped)
```

**enumerate.** Each lap, `enumerate` hands the loop a **pair**: a position number and the item, written `(0, "Ada")`. The loop header `for i, name in ...` splits each pair into two names, `i` and `name`. Counting starts at 0; `enumerate(names, start=1)` starts at 1 instead, which is handy for numbered lists shown to people.

This replaces the clumsy `for i in range(len(names)): name = names[i]`. That version works, but it is longer, and every `names[i]` is a chance to use the wrong index. Interviewers notice which one you write.

**zip.** Like the teeth of a zipper meeting, `zip(names, scores)` pairs the first name with the first score, the second with the second, and so on: `("Ada", 90)`, then `("Bo", 75)`. It works with three or more sequences as well.

**Unequal lengths.** `zip` **stops at the shortest** sequence. Here `scores` has only two items, so `"Cy"` is silently left out: no error, no warning. That is a classic bug when two lists were meant to line up but one lost an item. If the lengths must match, say so: `zip(names, scores, strict=True)` raises a `ValueError` when one runs out early, so the mistake fails loudly instead of losing data.

Both helpers produce their pairs **one at a time** as the loop asks for them, like `range`, instead of building a list first. To see all the pairs at once, wrap them in `list(...)`: `list(zip(names, scores))` is `[("Ada", 90), ("Bo", 75)]`.

> "`enumerate(seq)` yields (index, item) pairs, so you get the position without `range(len(...))`. `zip(a, b)` pairs items by position and stops at the shortest input, silently dropping the rest; use `strict=True` when the lengths must match."
