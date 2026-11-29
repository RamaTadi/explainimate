A regular instance stores its attributes in a per-instance **`__dict__`**, so you can add any name at any time. Declaring **`__slots__`** tells CPython the exact field names up front: it reserves one pointer-sized word per name **inside the object** and creates a **member descriptor** on the class for each (`S.x` is `<member 'x' of 'S' objects>`). Reading `s.x` is a fixed-offset load; there is no `__dict__` and no `__weakref__` unless you list them.

```python
class S:
    __slots__ = ('x', 'y')
    def __init__(self, x, y):
        self.x, self.y = x, y

s = S(1, 2)
s.z = 3   # AttributeError: 'S' object has no attribute 'z'
```

**Measure honestly.** On CPython 3.12 (64-bit) `sys.getsizeof` reports 48 bytes for both a regular two-attribute instance and the slotted one, because it is shallow: it ignores the regular instance's separate values array. `tracemalloc` over 100,000 instances shows about **80 B vs 48 B** per instance, and about 144 B once a real `__dict__` has been materialized. Since 3.11 regular instances are already lazy about building dicts, so the win is smaller than in older versions.

**Caveats**
- Every class in the MRO must define `__slots__`; a base without it (or a subclass that forgets it) brings `__dict__` back. Subclasses list only *new* names.
- Two bases with non-empty slots cause `TypeError: multiple bases have instance lay-out conflict`; mixins should use `__slots__ = ()`.
- No class attribute may share a slot's name (`ValueError`), so defaults go in `__init__`.
- Add `'__weakref__'` for `weakref.ref`; add `'__dict__'` for dynamic attributes or `functools.cached_property`.
- `@dataclass(slots=True)` (3.10+) generates the slots, and `weakref_slot=True` (3.11+) adds `__weakref__`. It returns a *new* class, so zero-argument `super()` in its methods fails on 3.12; use `super(Cls, self)`.

> *"`__slots__` swaps the per-instance dict for fixed fields inside the object, accessed through descriptors on the class. It saves memory for many small objects and forbids undeclared attributes, but every class in the hierarchy has to declare it, and you opt back in to `__weakref__` or `__dict__` when you need them."*
