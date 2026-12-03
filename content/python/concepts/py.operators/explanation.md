An **operator** is a symbol that combines values into a new value, like `+` in `2 + 3`. Python has three everyday families.

**Arithmetic operators** do maths:

```python
print(7 + 2)    # 9
print(7 - 2)    # 5
print(7 * 2)    # 14
print(7 / 2)    # 3.5   true division, always gives a float
print(7 // 2)   # 3     floor division: whole part only
print(7 % 2)    # 1     modulo: the remainder
print(7 ** 2)   # 49    power: 7 squared
```

The three that surprise beginners are about dividing. Picture 7 sweets shared between 2 friends. `/` gives the exact answer, `3.5`, and always returns a **float** (a number with a decimal point), even for `6 / 2`, which is `3.0`. `//` gives how many whole sweets each friend gets, `3`. `%` gives what is left over, `1`. A common use: `n % 2 == 0` tests whether `n` is even. `//` rounds **down**, so `-7 // 2` is `-4`, not `-3`.

**Comparison operators** compare two values and give back a **bool** (Boolean): `True` or `False`.

```python
print(5 > 3)     # True
print(5 == 5)    # True   == asks "equal?"
print(5 != 5)    # False  != asks "not equal?"
```

Do not confuse `==` (compare) with `=` (assign a name).

**Logical operators** combine True/False answers:

- `a and b` is True only when **both** are True.
- `a or b` is True when **at least one** is True.
- `not a` flips True to False and back.

```python
age = 20
print(age >= 18 and age < 65)   # True
print(not age > 30)             # True
```

Python works out arithmetic first, then comparisons, then `not`, `and`, `or`. Use brackets whenever you are unsure.

You may also see `&` and `|`. They are not the same as `and`/`or`: they work on the individual bits of integers. For conditions in an `if`, always write `and`, `or`, `not`.

> "`/` is true division and returns a float, `//` is floor division, and `%` is the remainder. Comparisons return booleans, and `and`/`or`/`not` combine them; `&` and `|` are bitwise operators, not logical ones."
