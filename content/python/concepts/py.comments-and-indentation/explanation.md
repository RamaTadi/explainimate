A **comment** is a note for humans. Anything after a `#` on a line is ignored by Python.

```python
# greet adults
age = 20
if age >= 18:
    print("adult")
    print("welcome")
print("done")
```

Many languages use curly braces `{ }` to group lines. Python uses **indentation**: spaces at the start of a line. A group of lines that belong together is a **code block**.

How a block works:

1. A line that ends with a colon `:` (like `if age >= 18:`) says "a block comes next".
2. The lines **indented underneath** it, by the same amount, are the block. The usual size is 4 spaces.
3. A line that goes back to the left is **outside** the block, and the block is over.

In the example, `print("adult")` and `print("welcome")` are inside the `if`: they run only when `age >= 18` is true. `print("done")` is not indented, so it runs every time. With `age = 10` the output is just `done`.

Indentation is not decoration in Python: it **changes what the program does**. If you forget the indent after a colon, or indent by a different amount in the same block, Python stops with an `IndentationError`.

> "Python marks blocks with indentation, not braces. A colon opens a block, the indented lines under it are the block, and comments start with `#` and are ignored."
