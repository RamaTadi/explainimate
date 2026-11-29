A **descriptor** is any object whose *type* defines `__get__`, `__set__` or `__delete__`, stored as an attribute of a **class**. When you access that attribute through an instance, Python calls the descriptor instead of returning it. (CPython 3.12; the rules are the same in all modern Python 3.)

- **Data descriptor**: defines `__set__` or `__delete__` (e.g. `property`, `__slots__` members).
- **Non-data descriptor**: defines only `__get__` (functions, `classmethod`, `staticmethod`, `functools.cached_property`).

**Read lookup order** for `obj.name` (`object.__getattribute__`): first search `type(obj).__mro__` for `name` — the first class that has it wins. Then:

1. found a **data descriptor** → return `found.__get__(obj, type(obj))`
2. `name` in **`obj.__dict__`** → return it
3. found a **non-data descriptor** → call its `__get__`; a plain class attribute → return it
4. otherwise `AttributeError` — and if the class defines **`__getattr__`**, it is called as a fallback

**Writes** (`obj.name = v`) only have two rungs: a data descriptor's `__set__`, otherwise `obj.__dict__[name] = v`. So a property can't be shadowed, but a method can.

```python
class Temp:
    @property
    def c(self): return 21
    def f(self): return 'method'

t = Temp()
t.__dict__.update(c=99, f=lambda: 'inst')
print(t.c, t.f())   # 21 inst
```

**Methods are descriptors.** `function.__get__(obj, cls)` returns a new **bound method** (`__self__ = obj`), which is where `self` comes from; through the class (`obj=None`) it returns the plain function. `staticmethod.__get__` returns the raw function; `classmethod.__get__` binds to the class.

**`__set_name__(self, owner, name)`** (PEP 487, Python 3.6+) is called by `type.__new__` for each descriptor in the class body, so a reusable field (e.g. a `Positive` validator) learns its attribute name without repeating it. It is not called for descriptors attached after class creation.

> Interview sentence: *"A descriptor is a class attribute that implements `__get__`/`__set__`/`__delete__`. Attribute lookup checks data descriptors on the type first, then the instance dict, then non-data descriptors and class attributes, then `__getattr__` — that's how methods bind `self`, and how property, classmethod and staticmethod work."*
