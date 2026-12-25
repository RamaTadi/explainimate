An **exception** is Python's way of saying "something went wrong while running this line". Python creates an error object, stops what it was doing, and, if nothing deals with it, ends the program and prints a **traceback**: a report of where the error happened and how the program got there.

Why care: reading a traceback quickly is the first debugging skill, and "what is an exception?" and "syntax error vs exception?" are classic first questions.

```python
def avg(nums):
    return sum(nums) / len(nums)

def report(xs):
    print(avg(xs))

report([])
```

Output (file paths shortened):

```text
Traceback (most recent call last):
  File "report.py", line 7, in <module>
    report([])
  File "report.py", line 5, in report
    print(avg(xs))
  File "report.py", line 2, in avg
    return sum(nums) / len(nums)
ZeroDivisionError: division by zero
```

**Read it from the bottom up.**
1. **Last line: what went wrong.** The exception's type, `ZeroDivisionError`, and a message. The list is empty, so `len(nums)` is 0.
2. **Just above: where it happened.** File, line number, function name, and the line of code itself: line 2, inside `avg`.
3. **Further up: how you got there.** `avg` was called by `report` on line 5, which was called by the top-level code on line 7. `<module>` means the file's top level, outside any function.

The header says **most recent call last**: the oldest call is at the top and the newest, where it broke, is at the bottom. That is why you start reading at the bottom.

Often the line that broke is not the line with the real mistake. Here `avg` is fine; the bug is that `report([])` passed an empty list. Walk up the chain until you reach your own wrong decision.

**Syntax error vs exception.** A **syntax error** means the code is not valid Python, such as a missing bracket. Python finds it while reading the file, so **no line runs at all**. An exception happens while valid code is running, at the moment a line fails.

> "An exception is an error object raised while the program runs; unhandled, it stops the program with a traceback. I read the traceback bottom up: error type and message, then the failing line, then the calls that led there."
