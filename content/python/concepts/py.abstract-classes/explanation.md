An **abstract base class** is a parent class that says "every child of mine must have these methods" and refuses to be used on its own. Python checks the rule when you create an object.

Why care: "What is an abstract class and how do you make one?" is a common question. It is also how you make a family of classes promise the same methods.

```python
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        ...

class Square(Shape):
    def __init__(self, side):
        self.side = side
    def area(self):
        return self.side ** 2

Square(3).area()   # 9
Shape()            # TypeError: Can't instantiate abstract class Shape ...
```

**The two pieces.**

- `ABC` (short for abstract base class) comes from the `abc` module. Inheriting from it turns the checking on.
- `@abstractmethod` marks a method as **required**. The body is usually just `...`, because each subclass writes its own version.

**What Python checks.** When you call a class to create an object, Python looks for abstract methods that are still unfilled. If any remain, it raises `TypeError` and no object is made. That is why:

- `Shape()` fails: `area` is abstract in `Shape` itself. To **instantiate** a class means to create an object from it.
- `Square(3)` works: `Square` fills in `area`, so nothing is missing.
- A subclass that forgets `area` fails too:

```python
class Blob(Shape):
    pass

Blob()   # TypeError: Can't instantiate abstract class Blob ...
```

**Why that helps.** Without the abstract class, `Blob()` would be created happily, and the mistake would show up much later, when some code calls `blob.area()`. With it, the error appears at the line that creates the object, with a message that names the missing method. The base class becomes a **contract**: code that receives any `Shape` can rely on `area()` existing.

Keep the abstract methods few and essential. A subclass can still inherit ordinary, non-abstract methods from the base class as usual.

> "An abstract class inherits from `ABC` and marks required methods with `@abstractmethod`. Python won't instantiate any class with unfilled abstract methods, so a subclass that forgets one fails at creation with a clear `TypeError`."
