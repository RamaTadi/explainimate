A **closure** is a function that remembers variables from the function it was created inside. It remembers them even after that outer function has finished.

Closures are how a function can keep a private counter, and they are the building block of decorators.

```python
def make_counter():
    count = 0
    def inc():
        nonlocal count
        count += 1
        return count
    return inc

c = make_counter()
print(c())   # 1
print(c())   # 2
```

**Functions are objects.** `def` creates a function object and gives it a name. So a function can return another function, which is exactly what `make_counter` does: it returns `inc`.

**How it remembers.** `count` is a local variable of `make_counter`. Normally a function's local variables disappear when it returns. But the inner function `inc` uses `count`, so Python keeps that variable alive in a small box called a **cell**, attached to `inc`. The inner function together with the variables it remembers is the closure.

Each call of `c()` reads and updates the same cell, so the count carries on: 1, then 2.

**Each closure has its own cell.** Calling `make_counter()` again creates a new `count` and a new `inc`. Two counters do not affect each other.

**Why `nonlocal`?** Inside `inc`, the line `count += 1` assigns to `count`. Without `nonlocal count`, Python would treat `count` as a brand-new local variable of `inc`. The word `nonlocal` says "this is the variable of the function around me". Reading a remembered variable needs no declaration; only assigning does.

> "A closure is a function plus the variables it remembers from the function it was created in. Python keeps those variables in cells, so they survive after the outer function returns. Use nonlocal to assign to one."
