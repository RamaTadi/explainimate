`==` asks "do these two have **the same value**?". `is` asks "are these **the very same object**?". Those are different questions, and they can give different answers.

Why care: "`is` vs `==`?" is one of the most common Python interview questions, and mixing them up causes real bugs.

```python
a = [1, 2, 3]
b = [1, 2, 3]     # a second, separate list
c = a             # a second name for the first list

a == b    # True   same contents
a is b    # False  two different objects
a is c    # True   one object, two names
```

**Why `a is b` is False.** Each `[1, 2, 3]` written in the code builds a **new** list object. So `a` and `b` point at two objects that happen to hold equal items. `==` compares what is inside, item by item, and says True. `is` only checks whether both names point at one object, and they don't.

**`id()` is the object's identity tag.** `id(x)` returns a number that is unique to that object for as long as it exists. `a is b` means exactly `id(a) == id(b)`. In the example, `id(a)` and `id(c)` are equal; `id(b)` is different.

**Which one to use.**
- Use `==` whenever you care about values: numbers, strings, lists, anything.
- Use `is` only to check for `None` (and `True`/`False`). There is exactly one `None` object in a running program, so `if x is None:` is precise and is the standard style.

**A trap.** Python reuses some objects to save memory, such as small whole numbers and short strings. So `x = 5; y = 5; x is y` may print True, while the same test with a large number may print False. That reuse is an internal detail; never write `is` to compare numbers or strings.

**A quick test.** Ask yourself: "Would two equal copies be fine here?" If yes, you want `==`. Only if it must be one particular object do you want `is`.

> "`==` compares values; `is` compares identity, whether both names refer to the same object, which is `id(a) == id(b)`. Two separately built equal lists are `==` but not `is`. Use `is` only for `None`, `True`, `False`; use `==` for everything else."
