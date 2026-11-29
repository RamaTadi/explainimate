Normally every object keeps its attributes in its own small dictionary, `obj.__dict__`. That is why you can add any attribute at any time. `__slots__` lets a class list its attributes up front instead. Python then stores them in **fixed places inside the object**, with no dictionary.

Why care: each object becomes smaller. That matters when a program holds millions of objects. As a bonus, a misspelt attribute name raises an error instead of silently creating a new attribute.

```python
class Point:
    __slots__ = ('x', 'y')        # the only attributes allowed
    def __init__(self, x, y):
        self.x = x
        self.y = y

p = Point(1, 2)
p.x = 10      # fine
p.z = 3       # AttributeError: no slot called 'z', and no dict
```

**How it works.** When the class is created, Python reserves one field per name inside each object. It also puts a small helper on the class for each name, so `Point.x` is that helper. This helper is a **descriptor**, the same mechanism behind `property`. Reading or writing `p.x` goes through it to the fixed field. A name that isn't listed has no field and no dictionary to fall back on, so assigning it fails.

**The one rule.** Every class in an inheritance chain must declare `__slots__`. If any parent class doesn't, objects get a dictionary from that parent anyway, and you lose the benefit. A class with no fields of its own writes `__slots__ = ()`. A child lists only its new names.

**When to use it:** for classes with a very large number of small objects and a fixed set of fields, like records, points or tree nodes. Skip it for ordinary classes. If you use dataclasses, `@dataclass(slots=True)` writes the slots for you.

> "`__slots__` declares an object's fields up front, so they are stored in fixed places instead of a per-object dict. That saves memory for many objects and rejects undeclared attributes, as long as every class in the hierarchy declares slots."
