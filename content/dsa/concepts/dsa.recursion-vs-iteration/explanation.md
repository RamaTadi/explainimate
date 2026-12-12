**Iteration** means repeating work with a loop. **Recursion** means a function calling itself on a smaller input. Anything you can write one way, you can write the other way.

Why care: "recursion or loop, what are the trade-offs?" is a classic fresher question, and the answer is mostly about memory, not speed.

**The same job, two ways.** Sum the numbers 1 to n:

```python
def total_rec(n):
    if n == 0:                 # base case
        return 0
    return n + total_rec(n - 1)

def total_loop(n):
    s = 0
    for i in range(n + 1):
        s += i
    return s

print(total_rec(4), total_loop(4))   # 10 10
print(total_loop(100_000))           # 5000050000
total_rec(100_000)                   # RecursionError
```

**Why they differ.** Both versions do n additions, so both take O(n) time. But `total_rec(4)` cannot finish until `total_rec(3)` returns, which waits for `total_rec(2)`, and so on. Every waiting call keeps a **stack frame** (its own copy of `n` and where to resume) on the call stack. That is n + 1 frames: **O(n) extra space**. With n = 100,000 the stack runs out of room and Python raises `RecursionError`.

The loop runs inside one frame. It keeps a single running total `s` and updates it in place: **O(1) extra space**, and no depth limit.

**When recursion is the better choice.** When a problem branches, like visiting every node of a tree or trying every choice, recursive code mirrors the problem and stays short. The equivalent loop has to manage its own **explicit stack**: a list you push sub-problems onto and pop them off, doing by hand what the call stack did for you.

**Rule of thumb.**
- Small depth and a naturally recursive shape (trees, divide and conquer): recursion.
- A long chain of calls, deep input, or tight memory: a loop.
- Converting: carry the result in a variable for a simple chain; use your own stack for branching recursion.

> "Recursion and loops can express the same algorithms with the same time cost. Recursion keeps a frame per waiting call, so it costs O(depth) space and can overflow; a loop uses O(1) frames. I use recursion for trees and branching problems, loops for deep linear work."
