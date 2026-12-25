`super()` lets a method in a child class call **the parent class's version** of the same method.

Why care: the moment a child class writes its own `__init__`, the parent's `__init__` stops running unless you call it. "What does `super()` do, and why call `super().__init__()`?" is a standard follow-up to inheritance.

```python
class Animal:
    def __init__(self, name):
        self.name = name

class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name)   # run Animal's setup
        self.breed = breed       # then add Dog's own part

d = Dog("Rex", "collie")
d.name, d.breed   # ('Rex', 'collie')
```

**Why it is needed.** `Dog` defines its own `__init__`, so it **overrides** `Animal.__init__`: Python finds `Dog`'s version first and stops looking. Without the `super()` line, `Animal`'s code never runs, `self.name` is never set, and `d.name` raises `AttributeError`.

**What happens step by step.**
1. `Dog("Rex", "collie")` creates an empty object and runs `Dog.__init__`.
2. `super().__init__(name)` jumps to `Animal.__init__` with the **same object** as `self`. It sets `self.name`.
3. Control comes back to `Dog.__init__`, which sets `self.breed`.

The parent fills in the shared attributes; the child adds its own. Calling `super()` first is the usual order, so the child can rely on what the parent set up.

**Not just for `__init__`.** Any overriding method can use `super()` to **extend** the parent instead of copying it:

```python
class Dog(Animal):
    def describe(self):
        base = super().describe()   # Animal's version
        return base + " that barks"
```

**Why `super()` and not `Animal.__init__(self, name)`?** Writing the parent's name works for one parent, but `super()` does not hard-code it. If you later change the parent class, the call still goes to the right place. With several parents, `super()` follows Python's search order through all of them, so each class's setup runs once.

> "`super()` returns the next class up in the method search order, usually the parent, so an overriding method can call the parent's version. In `__init__` you call `super().__init__(...)` so the parent's setup still runs before the child adds its own attributes."
