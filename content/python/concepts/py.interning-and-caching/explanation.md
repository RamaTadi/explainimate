`==` and `is` ask two different questions. `==` asks whether two things have the **same value**. `is` asks whether two names point at the **very same object**.

Mixing them up causes bugs that only appear with some values. It is also a favourite interview question.

```python
a = [1, 2]
b = [1, 2]
a == b      # True:  equal values
a is b      # False: two separate lists

if result is None:   # the right way to test for None
    ...
```

**How it works.** Every object has an identity: it is one particular object in memory. `is` compares identities. `==` compares values, and each type decides what "equal" means. Two lists with the same items are equal, but they are still two objects.

**When to use `is`.** Only for one-of-a-kind objects. There is exactly one `None`, one `True` and one `False`, so `x is None` asks exactly the right question. Use `==` for everything else: numbers, strings, lists, your own objects.

**The trap.** To save memory, Python keeps one shared copy of each small integer, and it also reuses some strings. So `is` can seem to work:

```python
a = int('256');  b = int('256');  a is b    # True (shared)
x = int('1000'); y = int('1000'); x is y    # False (separate)
```

Which objects get shared is an internal detail that can differ between programs. Never rely on it. Python even warns about `x is 1000` written with a literal number.

> "`==` compares values; `is` checks whether two names refer to the same object. Use `is` only for `None`, `True` and `False`. It can look like it works on small numbers because Python shares them, but use `==` for values."
