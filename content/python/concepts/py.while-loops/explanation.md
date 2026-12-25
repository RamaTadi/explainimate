A **`while` loop** repeats its block **as long as a condition stays true**. Python checks the condition before every lap; the moment it is false, the loop ends.

```python
n = 3
while n > 0:
    print(n)
    n -= 1          # count down
print("liftoff")
# 3
# 2
# 1
# liftoff
```

**How it runs.** Python checks `n > 0`: 3 is greater than 0, so it runs the block, which prints 3 and lowers `n` to 2. Then it goes **back to the condition** and checks again. After the lap that prints 1, `n` is 0, the check `0 > 0` is false, and the program continues after the loop. If the condition is false the very first time, the block never runs at all.

**Something must change.** The block has to move the condition towards false, here by `n -= 1`. Forget that line and `n` stays 3 forever, so `n > 0` is always true: an **infinite loop**. The program hangs, printing 3 again and again, until you stop it (Ctrl+C in a terminal). When a `while` loop hangs, the first question is: "what in the body changes the condition, and does it always change?"

**`for` vs `while`: when to use which.** This is a common first-round question.

- Use **`for`** when you have the items or know how many laps you need: each item in a list, each number in `range(10)`. The loop ends by itself when the items run out, so it cannot accidentally run forever.
- Use **`while`** when you repeat **until something happens** and cannot know the number of laps in advance: keep asking until the user types a valid answer, keep doubling until a value passes a limit, keep retrying until a request succeeds.

```python
x = 1
while x < 100:
    x *= 2
print(x)            # 128   (after 7 laps; nobody had to count them)
```

You will also see `while True:` with a `break` inside, which means "loop forever until I explicitly stop". The next lesson covers `break`.

> "A `while` loop checks its condition before each lap and runs the body while it is true. The body must eventually make the condition false, or it loops forever. Use `for` for a known sequence of items, `while` when you repeat until a condition changes."
