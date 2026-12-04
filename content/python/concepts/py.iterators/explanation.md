To make your own class work in a `for` loop, give it two special methods: **`__iter__`** and **`__next__`**. An object with both is an **iterator**.

Why care: "How do you make a class iterable?" is a common interview question, and the answer is exactly these two methods.

```python
class Countdown:
    def __init__(self, start):
        self.n = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.n == 0:
            raise StopIteration
        value = self.n
        self.n -= 1
        return value

for x in Countdown(3):
    print(x)
# 3
# 2
# 1
```

**What each method does.**

- `__iter__` answers "give me an iterator". This object is its own iterator, so it returns `self`.
- `__next__` answers "give me the next item". It returns one value each time it is called, and raises `StopIteration` when nothing is left.

`StopIteration` is not a real error here. It is the agreed signal for "I'm finished".

**What the `for` loop does.** It calls `iter(Countdown(3))` once, which runs `__iter__`. Then, every lap, it calls `next()` on the result, which runs `__next__`. Whatever `__next__` returns becomes `x`. When `__next__` raises `StopIteration`, the loop catches it quietly and ends.

The object remembers where it is in its own attribute, `self.n`. Each call to `__next__` reads it and moves it one step.

**One consequence: it gets used up.** Because the object is its own iterator, its position is stored on the object itself. After one full loop `self.n` is 0, so a second loop over the same object prints nothing:

```python
c = Countdown(2)
print(list(c))   # [2, 1]
print(list(c))   # []
```

If you need to loop many times, create a new `Countdown` each time, or have `__iter__` return a fresh iterator object instead of `self`.

> "A class is iterable when `__iter__` returns an iterator. An iterator also has `__next__`, which returns the next item or raises `StopIteration`. A `for` loop calls `iter()` once and `next()` each lap until `StopIteration`."
