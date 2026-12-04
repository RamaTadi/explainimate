A **nested loop** is a loop inside another loop. For **every single lap of the outer loop, the inner loop runs all the way through**, starting fresh. That is how you work with rows and columns: grids, tables, and the printed patterns that show up in first-round coding questions.

```python
for row in range(1, 4):
    for col in range(1, row + 1):
        print(col, end=" ")   # end=" ": stay on the same line
    print()                   # finish the row: move to a new line
# 1
# 1 2
# 1 2 3
```

**How it runs.** The outer loop sets `row = 1`. The inner loop then runs `col` from 1 to 1 and prints `1`. The plain `print()` ends the line. The outer loop moves on to `row = 2`, and the inner loop **starts again from 1**, this time running to 2. On `row = 3` it runs to 3. The inner loop's range depends on `row`, which is what makes each line one longer: a number pyramid.

Trace it with two counters in your head: the outer one ticks slowly, the inner one races through its whole range, resets, and races again.

**The work multiplies.** The inner body runs once per outer lap **times** its own laps. Above, that is 1 + 2 + 3 = 6 prints. A 3 × 4 grid is 12 laps. Two nested loops over the same list of 1,000 items run the inner body a **million** times. When a program is slow, a loop hidden inside another loop is one of the first things to look for.

**`break` affects only the inner loop.** A `break` inside the inner loop ends that inner loop; the outer loop carries on with its next lap.

**Another classic pattern: FizzBuzz.** Print 1 to 15, but "Fizz" for multiples of 3, "Buzz" for multiples of 5, and "FizzBuzz" for multiples of both. It is a single loop with an `if`/`elif` chain inside, and the trap is order: check `n % 15 == 0` (divisible by both) **first**. Otherwise 15 stops at the "Fizz" branch and never reaches "FizzBuzz". `%` gives the remainder, so `n % 3 == 0` means "divisible by 3".

> "In a nested loop the inner loop runs completely for every lap of the outer loop, so the work multiplies: rows × columns. Patterns like a number pyramid come from an inner range that depends on the outer variable."
