A normal generator is a one-way street: each `next()` pulls a value **out**. Two extra tools open it up. `send()` pushes a value **in**, and `yield from` lets one generator **hand the work to another**.

Why care: these come up when an interviewer asks how generators really work, and `yield from` is the clean way to split one big generator into smaller ones.

**send(): a value goes in at the pause.** `yield` is also an expression. When the generator resumes, the paused `yield` evaluates to whatever the caller sent.

```python
def averager():
    total = 0
    count = 0
    avg = None
    while True:
        x = yield avg        # hand out avg, then wait for x
        total += x
        count += 1
        avg = total / count

g = averager()
next(g)           # runs to the first yield, hands out None
g.send(10)        # x = 10, returns 10.0
g.send(20)        # x = 20, returns 15.0
```

What `send(10)` does, step by step:
1. The generator wakes up at the paused `yield`, and that `yield` becomes 10, so `x = 10`.
2. It runs on until the next `yield` and pauses again.
3. The value handed out there, `10.0`, is what `send` returns.

You must **start the generator first** with `next(g)`. A fresh generator has not reached any `yield`, so there is nowhere for a sent value to land, and Python raises `TypeError`.

**yield from: one generator delegates to another.**

```python
def inner():
    yield 1
    yield 2
    return 'done'

def outer():
    result = yield from inner()
    print('inner returned', result)
    yield 3

print(list(outer()))   # prints: inner returned done, then [1, 2, 3]
```

`yield from inner()` hands out every value of `inner` as if `outer` yielded it itself. Anything sent in is passed straight through to `inner`. When `inner` finishes, its `return` value becomes the value of the whole `yield from` expression, so `result` is `'done'`. Then `outer` carries on.

> "`send(v)` resumes a paused generator and makes the paused `yield` evaluate to `v`; you prime it with `next()` first. `yield from inner` delegates: it passes values out and sent values in, and evaluates to the inner generator's return value."
