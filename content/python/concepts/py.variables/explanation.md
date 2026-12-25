A **variable** is a name for a value, so you can use the value again later. You create one with **assignment**, the `=` sign:

```python
age = 25
name = "Asha"
print(age)       # 25
print(name)      # Asha
```

Read `age = 25` as "let the name `age` refer to the value `25`". The name goes on the left and the value on the right. The `=` here does not mean "equal to" like in maths; it means "assign".

**You can assign again.** A variable can be pointed at a new value at any time, and the old value is forgotten by that name:

```python
age = 25
age = age + 1    # right side first: 25 + 1 = 26
print(age)       # 26
```

Python always works out the **right side first**, then attaches the name on the left to the result.

**Several at once.** You can set more than one name on a single line:

```python
a, b = 1, 2      # a is 1, b is 2
```

**Choosing names.** A name can use letters, digits and underscores, but cannot start with a digit. Capital letters matter: `age` and `Age` are different names. Pick names that say what the value is, like `total_price`, and write them in lowercase with underscores.

You do not declare a variable's type first. Python figures it out from the value, and the same name can later refer to a different kind of value.

> "A variable in Python is a name bound to a value by assignment. The right-hand side is evaluated first, and re-assigning just binds the name to a new value."
