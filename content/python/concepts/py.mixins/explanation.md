A **mixin** is a small class that adds **one capability**, such as logging, to other classes. It is not meant to be used on its own; you "mix it in" as an extra parent.

Why care: "What is a mixin, and when is it better than inheritance?" is a common question about class design.

**The problem.** `Dog` and `Order` have nothing in common, but both need a `log()` method. A shared parent class would wrongly say they are the same kind of thing. Copying the method into both duplicates code.

**The mixin:**

```python
class LogMixin:
    def log(self, msg):
        print(type(self).__name__, msg)   # the class name, then the message

class Animal:
    def __init__(self, name):
        self.name = name

class Dog(LogMixin, Animal):
    pass

class Order(LogMixin):
    pass

Dog("Rex").log("woof")    # Dog woof
Order().log("paid")       # Order paid
```

`class Dog(LogMixin, Animal)` uses **multiple inheritance**: `Dog` has two parents. `Animal` says what a dog *is*; `LogMixin` adds something it *can do*.

**How Python finds the method.** Python searches the classes in the **MRO** (method resolution order), one fixed line:

```
Dog → LogMixin → Animal → object
```

- `dog.log` is not defined on `Dog`, so Python moves right and finds it on `LogMixin`.
- `Dog("Rex")` needs `__init__`. It is not on `Dog` or `LogMixin`, so the search continues to `Animal`, which has it.

That is why a mixin usually has **no `__init__` and no data of its own**: it stays out of the way and only adds its methods. It is listed **first**, to the left of the main parent, so its methods come early in the line.

**Habits that keep mixins simple.**

- One capability per mixin, named `SomethingMixin`.
- No state of its own; it works through `self`.
- Never create a mixin object directly.

Use a mixin when several **unrelated** classes need the same small ability. When the classes really are one kind of thing, a normal parent class is clearer. When the ability needs its own data, composition (holding a helper object) is often better.

> "A mixin is a small, stateless class that adds one capability through multiple inheritance. Listed first, it sits early in the MRO, so unrelated classes gain the method without claiming an is-a relationship."
