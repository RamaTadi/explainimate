To check whether brackets like `([]{})` are balanced, scan the string once and keep a **stack** of the openers that are still waiting for their closer.

Why care: "valid parentheses" is one of the most asked easy interview problems, and the same idea checks nested HTML tags, code blocks and expressions.

**The rule.** Brackets are balanced when every opener has a closer of the same kind and pairs **nest** instead of crossing. `([])` nests. `([)]` crosses, because `)` arrives while `[` is still open.

**The algorithm.**
1. Opener (`(`, `[` or `{`): push it.
2. Closer: pop the top of the stack. It must be this closer's partner. If the stack is empty or the top is the wrong kind, the string is invalid.
3. At the end, the stack must be **empty**. A leftover opener was never closed.

```python
def is_valid(s):
    partner = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in '([{':
            stack.append(ch)
        elif not stack or stack.pop() != partner[ch]:
            return False
    return not stack

print(is_valid("([]{})"))  # True
print(is_valid("([)]"))    # False: ) meets [
print(is_valid("(("))      # False: leftovers
```

Here `partner` is a dictionary that maps each closer to its opener, and `return not stack` returns True only when the stack is empty.

**Why a stack fits.** In nested brackets, the opener that must close next is always the **most recent one still open**. The newest waiting item goes first: that is last in, first out, exactly what a stack gives. A simple counter of open brackets is not enough. It would accept `([)]`, because it cannot tell the kinds or the order apart.

**Cost.** Each character is pushed or popped at most once, so the check is O(n) time, and the stack can hold up to n openers, so O(n) extra space.

**Common mistakes.** Popping from an empty stack when the string starts with a closer, and forgetting the final "stack is empty" check, which wrongly accepts `((`.

> "Push each opener; on a closer, pop and check it is the matching opener; at the end the stack must be empty. A stack fits because the most recent unclosed opener must close first. O(n) time and space."
