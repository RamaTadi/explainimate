A **property** is a method that looks like a plain attribute from the outside. Reading `p.age` quietly calls a method; writing `p.age = 31` can call another one.

Why care: it is how Python adds checks to an attribute **without** forcing callers to switch to `get_age()` and `set_age()`. "What is `@property`, and why use it instead of a getter method?" is a common question.

```python
class Person:
    def __init__(self, age):
        self.age = age               # goes through the setter too

    @property
    def age(self):                   # the getter
        return self._age

    @age.setter
    def age(self, value):            # the setter
        if value < 0:
            raise ValueError("age cannot be negative")
        self._age = value

p = Person(30)
p.age          # 30         runs the getter
p.age = 31     # runs the setter, which stores 31
p.age = -5     # ValueError: age cannot be negative
```

**How it works.** `@property` is a decorator: a line starting with `@` that changes the function below it. It turns `age` into a **property** stored on the class. After that:
- **reading** `p.age` calls the getter and gives you its return value;
- **assigning** `p.age = value` calls the method marked `@age.setter`.

The real value lives in a separate attribute, `_age`. The single underscore marks it as internal. It must have a different name: if the getter returned `self.age`, it would call itself forever.

Notice that `__init__` writes `self.age = age`, so even new objects go through the check: `Person(-1)` raises `ValueError`.

**Why not `get_age()` / `set_age()`?** In Python you start with a plain attribute, `self.age = age`. If you later need validation or a computed value, you turn it into a property, and **every caller keeps writing `p.age`**. Nothing outside the class changes. So getter and setter methods up front are unnecessary.

**Two common shapes**
- **Read-only:** a property with no setter. Assigning to it raises `AttributeError`.
- **Computed:** `area` returns `self.side ** 2` every time you read it, so it is always up to date.

Keep property code fast and free of surprises: it looks like a simple attribute read, so callers expect it to behave like one.

> "`@property` makes a method behave like an attribute: reading calls the getter, and `@x.setter` runs on assignment, so you can validate or compute values. You start with plain attributes and switch to a property later without changing callers."
