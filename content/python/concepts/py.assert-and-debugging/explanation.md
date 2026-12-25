Two tools help you catch and find mistakes. **`assert`** states something that must be true and stops the program the moment it is not. A **debugger** pauses a running program so you can look inside it.

Why care: "what does `assert` do?" and "how do you debug a Python program?" are standard questions. A good answer names a method, not just "I add prints".

**assert: check your assumptions.**

```python
def average(nums):
    assert len(nums) > 0, "need at least one number"
    return sum(nums) / len(nums)

average([5, 3])   # 4.0, the assert passes silently
average([])       # AssertionError: need at least one number
```

If the condition is true, nothing happens. If it is false, Python raises `AssertionError` with your message, right at that line, close to the real cause instead of somewhere later.

Use asserts for things that should **never** be false if your code is correct. Do **not** use them to check user input: asserts can be switched off (running `python -O` skips them), and the check would silently vanish. For bad input, raise a proper exception such as `ValueError`.

**Debugging: stop and look.** Here is a bug:

```python
def total(prices):
    t = 0
    for p in prices:
        t = p             # bug
    return t

print(total([5, 3, 2]))   # 2, expected 10
```

The quick way is **print debugging**: add `print(t, p)` inside the loop and read the output. It works, but you must guess what to print and clean up afterwards.

The stronger way is **`breakpoint()`**. Put it inside the loop, just above `t = p`, and run the program. It pauses there and opens **pdb**, the Python debugger: a prompt where you type commands while the program waits.
- `p t, p` prints the variables now.
- `n` runs the next line; `c` continues to the next pause; `q` quits.

Each pause shows `(0, 5)`, then `(5, 3)`, then `(3, 2)`. The total never grows: it just becomes the latest price. So `t = p` **replaces** instead of adding; the fix is `t += p`.

Whatever the tool, the method is the same: form a guess, look at the real values, compare with what you expected.

> "`assert` checks an assumption and raises `AssertionError` if it is false; it is for catching my own mistakes, not validating input, since asserts can be disabled. To debug, I pause with `breakpoint()` and inspect values in pdb."
