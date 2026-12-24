**Problem.** A string contains only the brackets `()[]{}`. Return `True` if every opening bracket is closed by the same kind, in the right order.

| input | expected | why |
|---|---|---|
| `"[{}()]"` | `True` | every pair closes properly |
| `"[(])"` | `False` | the pairs cross |
| `"(("` | `False` | never closed |

```python
def is_balanced(s):
    closer = {"(": ")", "[": "]", "{": "}"}
    expect = []
    for ch in s:
        if ch in closer:
            expect.append(closer[ch])
        elif not expect or expect.pop() != ch:
            return False
    return not expect

print(is_balanced("[{}()]"))   # True
print(is_balanced("[(])"))     # False
print(is_balanced("(("))       # False
```

**The idea.** The bracket opened last must be closed first. A **stack** fits that rule: it is a list where you add and remove only at the end, called the top.

When a bracket opens, push (add) the closer we now expect. When a closing bracket arrives, pop (remove) the top and compare. If they differ, or nothing was expected, the string is not balanced. At the end the stack must be empty, otherwise something was never closed.

Storing the **expected closer** instead of the opener makes the comparison simple: the two characters must be equal.

**Trap: only counting.** `"[(])"` has as many openers as closers of each kind, yet it is wrong. Counters lose the **order**, and the stack keeps it. With a single kind of bracket, one counter is enough, as long as it never drops below zero and ends at zero.

Each character is pushed or popped at most once: O(n) time and up to O(n) space for n characters.

**Listed in public interview-prep sources:** Infosys; data engineer, data scientist, data analyst roles. Sources: [internshala.com](https://internshala.com/blog/?p=25981), [educative.io](https://www.educative.io/blog/infosys-coding-interview-questions).

> "I keep a stack of the closing brackets I expect. An opener pushes its closer, and a closer must equal the one on top. At the end the stack must be empty. That is O(n) time and space."
