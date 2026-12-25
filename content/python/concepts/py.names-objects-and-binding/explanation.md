In Python, a variable is a **name** that refers to an **object**. It is not a box that holds a value. Assignment attaches a name to an object, and it never copies anything.

This one idea explains most "why did my list change?" bugs.

```python
a = [1, 2]
b = a
a.append(3)
print(b)       # [1, 2, 3]
print(a is b)  # True
```

**How it works.** An **object** is a value stored in memory, such as a list, a number or a string. `a = [1, 2]` creates a list object and attaches the name `a` to it. `b = a` does not build a second list. It attaches a second name, `b`, to the same list. There is one object with two names.

`a.append(3)` follows the name `a` to the object and changes that object. `b` points at the same object, so it shows the change too. The operator `is` asks "are these two names attached to the very same object?" Here the answer is `True`.

There are two different things you can do to a variable:

- **Mutating** changes the object itself (`a.append(3)`). Every name attached to that object sees the change.
- **Rebinding** moves one name to a different object (`a = [9]`). The other names stay where they were.

After `a = [9]`, the name `a` refers to a new list, while `b` still refers to the old one, so `print(b)` still shows `[1, 2, 3]`.

**Rule of thumb:** for every line, ask "does this move a name, or change an object?"

> "A Python variable is a name bound to an object. Assignment never copies: `b = a` gives the same object a second name. Mutating an object shows through every name; rebinding moves only one name."
