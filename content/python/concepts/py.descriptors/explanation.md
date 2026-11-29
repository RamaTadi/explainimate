When you write `obj.name`, Python checks several places in a fixed order. A **descriptor** is an object stored on a class that takes control of that lookup for one name. It is the mechanism behind `property`, methods, `classmethod` and `staticmethod`.

This explains where `self` comes from, and why a property can't be overwritten by assigning to the object.

```python
class Temp:
    @property
    def c(self):          # a property: read like an attribute
        return 21
    def f(self):
        return 'method'

t = Temp()
t.__dict__['c'] = 99      # sneak values into the object itself
t.__dict__['f'] = lambda: 'inst'
print(t.c)     # 21      the property wins
print(t.f())   # 'inst'  the object's own value wins
```

**The protocol.** A descriptor is an object whose class defines `__get__`, and possibly `__set__`. When it is stored on a class, reading `obj.name` calls its `__get__` instead of returning it. There are two kinds:

- A **data descriptor** has `__set__`, like `property`. It wins over the object's own attributes.
- A **non-data descriptor** has only `__get__`, like a plain function. The object's own attributes win over it.

**Lookup order for `obj.name`:**

1. A data descriptor found on the class.
2. The object's own attributes, `obj.__dict__`.
3. Other class attributes, with a non-data descriptor's `__get__` called.
4. `__getattr__`, if the class defines it.

**Methods are descriptors.** A function stored on a class is a non-data descriptor. Reading `p.f` calls the function's `__get__`, which returns a **bound method** with `p` attached. Calling it passes `p` as `self`. `staticmethod` doesn't attach anything. `classmethod` attaches the class instead.

> "A descriptor is a class attribute with __get__ (and maybe __set__) that controls access to that name. Data descriptors like property beat the instance dict; functions are non-data descriptors whose __get__ binds self."
