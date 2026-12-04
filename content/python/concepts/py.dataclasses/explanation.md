A **dataclass** is a normal class where Python writes the repetitive methods for you. You list the fields; the `@dataclass` decorator does the rest.

Why care: classes that mainly hold data are everywhere, and "What does `@dataclass` save you from writing?" is a common question.

**Without it**, even a tiny class needs this **boilerplate**, code that repeats a fixed pattern:

```python
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __repr__(self):
        return f"Point(x={self.x}, y={self.y})"
    def __eq__(self, o):
        return (self.x, self.y) == (o.x, o.y)
```

The names `x` and `y` appear again and again. Add a field and you must update three places.

**With it**, you only declare the fields:

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

p = Point(1, 2)
print(p)               # Point(x=1, y=2)
p == Point(1, 2)       # True
```

**How it works.** A **decorator** is a function applied to the class right after it is defined (the `@` line). `@dataclass` reads the **fields**, the lines of the form `name: type` in the class body. From them it writes three methods and adds them to the class:

- `__init__(self, x, y)`, which stores each argument on `self`;
- `__repr__`, which shows `Point(x=1, y=2)` when printed;
- `__eq__`, which says two points are equal when their fields are equal.

The result is an ordinary class. You can still add your own methods.

**Two things to know.**

- The types are **labels, not checks**. `Point("a", None)` is created without complaint. They document intent, and tools can read them.
- A field can have a default: `y: int = 0` makes `Point(5)` give `Point(x=5, y=0)`. Fields with defaults go after fields without.

Use a dataclass when a class mostly bundles named values. When the class is mostly behaviour, a plain class is fine.

> "`@dataclass` reads the field declarations and generates `__init__`, `__repr__` and `__eq__` for you. It removes boilerplate for classes that mainly hold data. The type hints are documentation, not enforced at runtime."
