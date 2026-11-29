In Python a class is an ordinary object, and the class of a class is a **metaclass**. `type(42)` is `int`, `type(int)` is `type`, and `type(type)` is `type`. Calling `type(name, bases, ns)` builds a class — the `class` statement is syntax for exactly that call. (CPython 3.12.)

**What `class Order(Base, tag='x'): ...` does, in order:**

1. Evaluate the bases and keywords.
2. **Pick the metaclass**: candidates are the explicit `metaclass=` (default `type`) and `type(b)` for every base; the winner is the one that is a subclass of all the others, else `TypeError: metaclass conflict`.
3. `ns = Meta.__prepare__(name, bases, **kw)` — a plain empty `dict` by default.
4. **Execute the body** with `ns` as its local namespace (`__module__` and `__qualname__` go in first). The class does not exist yet.
5. `Order = Meta(name, bases, ns, **kw)`: `type.__call__` runs `Meta.__new__` → `type.__new__`, which copies `ns`, computes the MRO, then calls **`__set_name__`** on each attribute and then the parent's **`__init_subclass__(**kw)`**; then `Meta.__init__` runs.
6. Apply class decorators, then bind the name.

```python
class Meta(type):
    def __new__(mcls, name, bases, ns, **kw):
        ns['created_by'] = mcls.__name__   # edit before the class exists
        return super().__new__(mcls, name, bases, ns, **kw)

class Order(metaclass=Meta): pass
print(type(Order).__name__, Order.created_by)   # Meta Meta
```

`Meta.__new__` can change the namespace and bases; `Meta.__init__` only sees the finished class. A metaclass's `__call__` controls `Order()`, and its methods are visible on the class but not on instances — which is how `Enum` supports `len(Color)` and `Color['RED']`.

Metaclasses are inherited and must combine: mixing bases whose metaclasses are unrelated (say `ABC` with your own `Registry`) raises a conflict until you write `class M(ABCMeta, Registry)`. For registration, validation or per-subclass configuration, prefer **`__init_subclass__`** (PEP 487, inherited, no conflicts) or a **class decorator** (one class, not inherited). Reach for a metaclass only for `__prepare__`, behaviour of the class object itself, or edits that must happen before the class exists.

> Interview sentence: *"A metaclass is the class of a class — `type` by default. The class statement picks the most derived metaclass of the bases, gets a namespace from `__prepare__`, runs the body in it and calls `metaclass(name, bases, ns)`, where `type.__new__` builds the class and fires `__set_name__` and `__init_subclass__`. Since 3.6 those two hooks or a class decorator cover most uses, so I only use a metaclass when I need `__prepare__` or to change how the class object itself behaves."*
