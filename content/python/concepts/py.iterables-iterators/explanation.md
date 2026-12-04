A `for` loop does not count positions. It asks the object for an **iterator**, a helper that hands out the items one at a time.

Knowing this explains why some objects can be looped over once and others many times.

```python
nums = [10, 20, 30]
it = iter(nums)    # ask for an iterator
print(next(it))    # 10
print(next(it))    # 20
print(next(it))    # 30
next(it)           # StopIteration: nothing left
```

**Two words to learn.**

- An **iterable** is anything you can loop over: a list, string, dict, set or file. It can give you an iterator.
- An **iterator** is a one-time cursor. Each `next()` call returns the following item and moves the cursor forward.

**How `for x in nums` works.** Python first calls `iter(nums)` to get an iterator. Then it calls `next()` on it again and again, running your loop body once per item. When the items run out, the iterator raises `StopIteration`. The `for` loop catches that signal quietly and ends.

**An iterator is used up.** A cursor that has reached the end stays at the end:

```python
it = iter([1, 2])
print(list(it))   # [1, 2]
print(list(it))   # []   <- already used up
```

A list is different. It is an iterable, so every `for` loop over it calls `iter()` and gets a **fresh** iterator. That is why you can loop over the same list as many times as you like, but not over the same iterator.

Many everyday tools hand you an iterator, not a list: `enumerate`, `zip`, `map` and `open()` all work this way. If you need to loop twice, turn the result into a list first.

> "A for loop calls iter() on an iterable to get an iterator, then calls next() until StopIteration. An iterator is one-shot and gets used up; an iterable like a list can produce a fresh iterator every time."
