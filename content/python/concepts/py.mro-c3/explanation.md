Every Python class has a **method resolution order** (`Cls.__mro__`): one flat list of classes that attribute lookup walks left to right, stopping at the first class that defines the name. Since Python 2.3 (and in CPython 3.12) it is computed with the **C3 linearization**:

```
L[C] = C + merge(L[B1], …, L[Bn], [B1, …, Bn])
```

**merge**: take the head of the first list; it is *good* if it appears in no list's tail (everything after the first element). Append a good head and remove it from every list, then start over. If the head is not good, try the next list's head. If no head is good, there is no consistent order and the `class` statement raises `TypeError: Cannot create a consistent method resolution order (MRO)…`.

C3 guarantees **children before parents**, **local precedence order** (bases in the order written) and **monotonicity** (a parent's MRO is never reordered in a subclass).

```python
class A:
    def greet(self): print("A")
class B(A):
    def greet(self): print("B"); super().greet()
class C(A):
    def greet(self): print("C"); super().greet()
class D(B, C):
    def greet(self): print("D"); super().greet()

D().greet()   # D B C A  (one per line)
D.__mro__     # (D, B, C, A, object)
```

`L[D] = D + merge([B, A, O], [C, A, O], [B, C])`: B is good; A is rejected (it is in the tail of `[C, A, O]`); C is good; then A; then `object`.

**`super()` is not "my parent".** Inside `B`, zero-argument `super()` means `super(B, self)`: look in `type(self).__mro__` *after* `B`. For a `B()` that is `A`; for a `D()` it is `C`. Because the next class is only known at run time, cooperative methods take the keyword arguments they own and forward the rest:

```python
def __init__(self, *, title, **kwargs):
    self.title = title
    super().__init__(**kwargs)
```

Every class in the chain must call `super()`, and leftover keywords reaching `object.__init__` raise `TypeError` — so typos fail loudly.

> Interview sentence: *"C3 merges the bases' MROs so children come before parents and the written base order is kept — or class creation fails with a TypeError. `super()` means 'the next class in `type(self).__mro__`', not the parent, so cooperative methods take their own kwargs and pass the rest along."*
