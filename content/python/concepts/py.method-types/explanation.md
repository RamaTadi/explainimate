A method is a function defined inside a class. Python has **three kinds**, and they differ in one thing: what Python passes in automatically as the first argument.

Why care: "`@classmethod` vs `@staticmethod`?" is one of the most common Python class questions, and picking the wrong kind makes code awkward to reuse.

```python
class Pizza:
    def __init__(self, size):
        self.size = size

    def describe(self):          # instance method
        return f"{self.size} cm"

    @classmethod
    def small(cls):              # class method
        return cls(20)

    @staticmethod
    def slices(size):            # static method
        return size // 5

p = Pizza(30)
p.describe()       # '30 cm'
Pizza.small().size # 20
Pizza.slices(30)   # 6
```

**Instance method** (no decorator). Python passes the object you called it on as `self`. `p.describe()` really runs `Pizza.describe(p)`. Use it when the work reads or changes one object's data.

**Class method** (`@classmethod`). A decorator is a line starting with `@` that changes how the function below it behaves. Here Python passes the **class itself** as `cls`, whether you call it on the class or on an object. Because `cls` is the class, `cls(20)` builds a new object. That makes class methods the usual way to write **alternative constructors**: extra, named ways to create an object, such as `Pizza.small()` or `Date.from_string("2024-01-31")`. Using `cls` instead of the name `Pizza` means a subclass (a class built on top of this one) gets objects of its own type.

**Static method** (`@staticmethod`). Python passes **nothing extra**. It is a plain function that lives inside the class because it belongs there by topic. It cannot see the object or the class unless you pass them in.

**Rule of thumb**
- Needs the object's data → instance method.
- Needs the class, often to create objects → class method.
- Needs neither → static method, or simply a normal function outside the class.

> "An instance method gets the object as `self`; a `@classmethod` gets the class as `cls`, which is ideal for alternative constructors; a `@staticmethod` gets nothing extra and is just a helper grouped with the class."
