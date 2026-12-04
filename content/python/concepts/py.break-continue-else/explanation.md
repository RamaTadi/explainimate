Three small keywords change how a loop runs, and one surprising `else` reports how it ended.

- **`continue`** skips the rest of the **current lap** and jumps to the next one.
- **`break`** leaves the **whole loop** at once.
- **`pass`** does **nothing**. It is a placeholder where Python requires a statement.

```python
for n in [1, 2, 3, 4, 5]:
    if n == 2:
        continue     # skip 2, carry on with 3
    if n == 4:
        break        # stop the loop completely
    print(n)
# 1
# 3
```

**How it runs.** On the lap with `n = 2`, `continue` jumps straight back to the top of the loop, so `print` never runs for 2. On the lap with `n = 4`, `break` ends the loop: 4 is not printed and 5 is never even looked at. Both work the same way in `while` loops.

**`pass` is not `continue`.** `pass` lets the lap carry on normally; it just fills a spot that cannot be empty, such as a function or `if` block you have not written yet: `if n == 2: pass` changes nothing at all. Interviewers often ask for the three differences in one sentence: *continue skips a lap, break exits the loop, pass does nothing.*

**The loop `else`.** A `for` or `while` loop can have an `else` block. It runs **only if the loop finished without hitting `break`**. Think of it as "no break happened". It is made for searches:

```python
for n in [3, 5, 7]:
    if n % 2 == 0:
        print("found even")
        break
else:
    print("no even number")   # runs: the loop never broke
```

With `[3, 4, 7]` the loop finds 4, prints "found even" and breaks, so the `else` is skipped. Without loop-`else` you would need an extra `found = False` flag and a check after the loop.

The name confuses many people, because it does not mean "if the loop did not run". If you use it, a short comment such as `# no break` helps the next reader.

`break` and `continue` only affect the **innermost** loop they are in. In nested loops, an inner `break` leaves only the inner loop.

> "`continue` skips to the next lap, `break` exits the loop, `pass` is an empty placeholder that does nothing. A loop's `else` runs only when the loop finishes without a `break`, which is handy for search loops."
