When you write `Point(1, 2)`, Python runs **two** methods, in order. **`__new__` creates** a new, empty object. **`__init__` fills it in.**

Why care: "`__new__` vs `__init__`?" and "Is `__init__` a constructor?" are common follow-up questions once you know classes.

```python
class Point:
    def __new__(cls, x, y):
        print("1. __new__ creates")
        obj = super().__new__(cls)    # a blank Point object
        return obj
    def __init__(self, x, y):
        print("2. __init__ fills in")
        self.x, self.y = x, y

p = Point(1, 2)
# 1. __new__ creates
# 2. __init__ fills in
```

**Step by step.**

1. Python calls `Point.__new__(cls, 1, 2)`. Its first parameter, `cls`, is the class itself, because no object exists yet. `super().__new__(cls)` asks the parent class, `object`, to make a blank object of that class. `__new__` returns it.
2. Python then calls `__init__(self, 1, 2)` on that object. `self` is the object `__new__` just made. `__init__` sets its attributes and returns nothing.
3. The finished object is the result of `Point(1, 2)`, and the name `p` now refers to it.

You almost never write `__new__`: every class inherits one that does step 1 for you. That is why ordinary classes only define `__init__`.

**Is `__init__` the constructor?** Strictly, no. A **constructor** creates the object; that is `__new__`. `__init__` is the **initialiser**: it sets up an object that already exists. People often say "constructor" for `__init__` in everyday talk, but in an interview the precise answer shows you know the order.

**When you do need `__new__`.**

- **Objects that cannot change after creation**, such as a subclass of `str`, `int` or `tuple`. By the time `__init__` runs, the value is already fixed, so it must be set in `__new__`:

```python
class Upper(str):
    def __new__(cls, text):
        return super().__new__(cls, text.upper())

Upper("hi")   # 'HI'
```

- **Controlling which object you get back**, for example returning one shared instance every time.

> "`__new__` is the constructor: it receives the class and returns a new object. `__init__` is the initialiser: it receives that object as `self` and sets its attributes. Override `__new__` only for immutable types or to control which object is returned."
