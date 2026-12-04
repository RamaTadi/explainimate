An **`if` statement** runs a block of code only when a condition is true. Add **`elif`** ("else if") for more checks and **`else`** for "none of the above". Python checks the conditions **from top to bottom and runs only the first block whose condition is true**.

```python
score = 85
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
else:
    grade = "F"
print(grade)        # B
```

**How it runs.** Python tests `score >= 90`: false, so it moves on. It tests `score >= 80`: true, so it runs `grade = "B"`. Then it **skips the rest of the chain**, even though `score >= 70` is also true. `else` runs only when every condition above it was false, and it never has a condition of its own.

A condition can be any value, not just `True` or `False`. Python uses its truthiness: `if items:` runs when the list is not empty.

**Order matters.** Because only the first true branch runs, put the narrowest check first. This version looks fine but is wrong:

```python
score = 95
if score >= 70:
    grade = "C"      # runs: 95 >= 70 is true
elif score >= 90:
    grade = "A"      # never reached
```

A score of 95 gets a C. Reviewing a chain like this, ask: "can an earlier branch swallow a case meant for a later one?"

**`if` vs a chain of `if`s.** Separate `if` statements are each checked on their own, so several can run. An `if`/`elif` chain picks exactly one branch at most.

**Does Python have a switch statement?** For years the answer was an `if`/`elif`/`else` chain, or a dictionary that maps each value to a result. Python now also has the `match` statement, covered in its own lesson, which compares a value against patterns.

For a quick either-or value there is a one-line form, the **conditional expression**:

```python
label = "pass" if score >= 50 else "fail"
```

> "`if`/`elif`/`else` checks conditions top to bottom and runs only the first true branch; `else` catches everything left. Order matters, so put specific checks first. Python's answer to switch is an if/elif chain, a dict lookup, or `match`."
