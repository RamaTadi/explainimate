A **`for` loop** runs the same block of code once for each item in a sequence. Each time around, called a **lap** or **iteration**, the loop variable is set to the next item.

```python
for i in range(5):
    print(i)        # 0, 1, 2, 3, 4  (one per line)

for ch in "hi":
    print(ch)       # h, then i
```

**How it runs.** Python asks the sequence for its first item, binds the name `i` to it, and runs the indented block. Then it takes the next item, binds `i` again, and runs the block again. When there are no items left, the loop ends and the program continues after it. You never manage a counter yourself.

**`range` makes the numbers.** `range(stop)` counts from 0 up to, but **not including**, `stop`, just like a slice. So `range(5)` gives 0, 1, 2, 3, 4: five numbers, and the loop runs five times.

- `range(1, 5)` gives 1, 2, 3, 4: start is included, stop is not.
- `range(0, 10, 3)` gives 0, 3, 6, 9: the third number is the step.
- `range(5, 0, -1)` gives 5, 4, 3, 2, 1: a negative step counts down.

**Is `range` a list?** No, and interviewers like to ask. `print(range(5))` shows `range(0, 5)`, not a list. A range stores only its start, stop and step and works out each number when the loop asks for it. So `range(1_000_000)` uses almost no memory. When you really need a list, write `list(range(5))`.

**Loop over items, not positions.** Beginners coming from other languages often write `for i in range(len(names)): print(names[i])`. In Python, loop over the items directly: `for name in names: print(name)`. It is shorter and cannot go out of range. When you need the position too, the `enumerate` lesson shows the clean way.

A common pattern is building a result across laps:

```python
total = 0
for n in [3, 1, 4]:
    total += n
print(total)        # 8
```

> "A `for` loop binds the loop variable to each item of a sequence in turn and runs the body once per item. `range(start, stop, step)` produces numbers up to but not including stop; it is a lazy range object, not a list."
