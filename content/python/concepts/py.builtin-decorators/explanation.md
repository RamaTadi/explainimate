Python ships with ready-made decorators. Three you will use constantly are **`@staticmethod`**, **`@property`** and **`@lru_cache`**. Each one is an ordinary decorator: `@d` above `def f` still means `f = d(f)`, and each hands back a changed version of your function.

Why care: "What does `@staticmethod` do?" and "What does `@lru_cache` do?" are quick-fire interview questions, and these three show up in almost every codebase.

```python
from functools import lru_cache

class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @staticmethod
    def c_to_f(c):                # no self: a helper kept in the class
        return c * 9 / 5 + 32

    @property
    def fahrenheit(self):         # read like an attribute, no ()
        return Temperature.c_to_f(self.celsius)

@lru_cache
def slow_square(n):
    print("computing", n)
    return n * n

t = Temperature(100)
t.fahrenheit             # 212.0
Temperature.c_to_f(0)    # 32.0
slow_square(4)           # prints "computing 4", returns 16
slow_square(4)           # returns 16 at once: no print
```

**`@staticmethod`: no `self`.** A normal method receives the object as `self`. A static method receives nothing extra; it is a plain function that lives inside the class because it belongs there. Call it on the class or on an object: `Temperature.c_to_f(0)`.

**`@property`: a method read like an attribute.** `t.fahrenheit` runs the method and gives back its result, with no brackets. The value is worked out fresh from `celsius` every time, so it never goes stale.

**`@lru_cache`: remember results.** The wrapped function keeps a **cache**: a dictionary from arguments to results. The first `slow_square(4)` runs the body and stores `4 → 16`. The second call finds `4` in the cache and returns `16` without running the body. **LRU** means *least recently used*: when the cache is full, it forgets the result used longest ago. Two rules: the arguments must be usable as dictionary keys (so no lists), and the function should always return the same result for the same arguments, with no side effects worth repeating.

All three are just `f = d(f)`: `staticmethod` and `property` wrap your function in a special object the class knows how to use, and `lru_cache` wraps it in a function with a memory.

> "`@staticmethod` makes a method that gets no `self`; `@property` lets a method be read like an attribute; `@lru_cache` remembers results by argument so repeated calls skip the work. Each is an ordinary decorator: `f = d(f)`."
