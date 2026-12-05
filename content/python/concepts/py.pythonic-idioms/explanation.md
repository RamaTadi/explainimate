**Pythonic** code uses Python's own built-in tools to say what you mean directly, instead of copying habits from other languages. An **idiom** is the usual, expected way to write a common task.

Why care: "what does Pythonic mean?" is a common interview question, and un-Pythonic code is the first thing a reviewer notices in a coding round.

The classic example is looping by index, a habit from languages such as C or Java:

```python
names = ["Ann", "Bo", "Cy"]
scores = [90, 75, 82]

# un-Pythonic: manage an index by hand
for i in range(len(names)):
    print(names[i], scores[i])

# Pythonic: ask for exactly what you need
for name, score in zip(names, scores):
    print(name, score)
# Ann 90
# Bo 75
# Cy 82
```

**The everyday idioms**
- **Loop over the items**, not their positions: `for name in names:`.
- Need the position too? `for i, name in enumerate(names, start=1):`. `enumerate` hands you (position, item) pairs, counting from `start`.
- Walking two lists together? `zip(names, scores)` pairs their items up by position.
- Building a new list? A comprehension: `[s for s in scores if s >= 80]` gives `[90, 82]`.
- Swapping or splitting values? Unpacking: `a, b = b, a` swaps two names with no temporary variable.
- Checking for an empty list? `if items:` instead of `if len(items) > 0:`, because an empty list counts as false.

**Why these are better.** Each idiom removes bookkeeping you could get wrong. With `range(len(...))` you can use the wrong index, go off by one, or mix up two lists. With `zip` or `enumerate` there is no index to get wrong, and the line itself states the intent: "for each name and its score".

**Pythonic does not mean clever.** A one-line trick that nobody can read is not Pythonic. If a comprehension needs three conditions and two nested loops, a plain loop is the Pythonic choice. The test is simple: would another Python programmer understand it at a glance?

> "Pythonic means using Python's own tools to state intent directly: loop over items, enumerate for positions, zip for parallel lists, comprehensions to build lists, unpacking to swap. It removes index bookkeeping bugs; readability, not cleverness, is the goal."
