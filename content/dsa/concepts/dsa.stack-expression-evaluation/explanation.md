**Postfix notation** (also called reverse Polish notation) writes each operator **after** its two operands. The usual (infix) `(7 - 2) * 3` becomes `7 2 - 3 *`. A single stack evaluates it in one left-to-right pass.

Why care: "evaluate a postfix expression" is a classic stack question, and it shows how calculators and compilers handle expressions without brackets.

**The algorithm.**
1. Number: push it.
2. Operator: pop the top value as **b**, pop the next as **a**, compute `a op b`, push the result.
3. At the end exactly one value is left: the answer.

```python
def eval_postfix(tokens):
    stack = []
    for t in tokens:
        if t in '+-*':
            b = stack.pop()       # right operand
            a = stack.pop()       # left operand
            if t == '+':
                stack.append(a + b)
            elif t == '-':
                stack.append(a - b)
            else:
                stack.append(a * b)
        else:
            stack.append(int(t))
    return stack.pop()

print(eval_postfix("7 2 - 3 *".split()))   # 15
```

Trace: push 7, push 2; `-` pops 2 and 7 and pushes 5; push 3; `*` pops 3 and 5 and pushes 15.

**Why order matters.** For `-` and `/`, the value pushed earlier is the **left** operand. The first pop gives b, the right side. Swapping them is the classic bug: it computes 2 - 7.

**Why postfix needs no brackets.** Each operator appears exactly when both its operands are ready on the stack, so the order of work is already spelled out. If a pop finds the stack empty, or more than one value is left at the end, the expression was malformed.

**From infix to postfix.** A second algorithm converts normal notation, also using a stack, this time of operators. Numbers go straight to the output. An operator first moves to the output any waiting operators that bind at least as tightly, then waits on the stack. `(` waits until its `)` arrives. So `3 + 4 * 2` becomes `3 4 2 * +`, because `*` binds tighter than `+`.

**Cost.** Each token is pushed and popped at most once: O(n) time and O(n) space.

> "Push numbers; on an operator pop b then a and push a op b; the last value is the answer. O(n). Postfix encodes the order of operations, so it needs no brackets."
