A **boolean** is a value that is either `True` or `False`. Comparisons such as `5 > 3` produce booleans. But `if` and `while` accept *any* value, not just booleans: Python decides whether that value counts as true or false. This is called **truthiness**.

```python
items = []
if items:
    print("have items")
else:
    print("empty")          # empty

print(bool(0), bool(""), bool([]), bool(None))   # False False False False
print(bool(5), bool("a"), bool([0]), bool(" "))  # True True True True
```

**The rule.** A value is **falsy** (treated as false) if it is "nothing" or "empty". Everything else is **truthy** (treated as true). The falsy values to remember are:

- `False` and `None`
- zero of any number type: `0`, `0.0`
- empty containers: `""`, `[]`, `()`, `{}`, `set()`

So `[0]` is truthy: it is a list with one item in it, even though that item is zero. `" "` holds a space, and `"False"` holds five letters, so both are truthy too.

`bool(x)` shows you how Python will judge `x`. Calling it is exactly what `if x:` does behind the scenes.

**Truthy is not the same as equal to `True`.** A classic interview trap: is `[]` equal to `False`? `[] == False` is `False`, because `==` compares values, and a list is not the boolean `False`. But `bool([])` is `False`, so `if []:` skips its block. Equality and truthiness are two different questions.

**Why it matters.** It lets you write short, readable checks: `if items:` instead of `if len(items) > 0:`, and `if name:` to mean "name is not empty". Don't write `if x == True:`; write `if x:`.

It can also bite: `if count:` treats a real count of `0` as "missing". When zero or empty is a valid value, test for what you mean, such as `if count is not None:`.

The words `and` and `or` use truthiness too, and they stop as soon as the answer is known. That is the next lesson, short-circuiting.

> "Every value has a truth value. `False`, `None`, zero and empty containers are falsy; everything else is truthy. `if x:` uses `bool(x)`, which is not the same as `x == True`, so `[] == False` is False even though `[]` is falsy."
