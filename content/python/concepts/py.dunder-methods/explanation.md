**Special methods**, also called **dunder methods** ("double underscore", like `__add__`), are methods Python calls for you when you use an operator or a built-in function. Defining them lets your own objects work with `+`, `==`, `len()` and more. That is **operator overloading**: giving an operator a meaning for your class.

Why care: it is how built-in types work too, and "What are dunder methods? How do you make `+` work for your class?" are standard questions.

```python
class Vector:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    def __eq__(self, other):
        return self.x == other.x and self.y == other.y

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

a, b = Vector(1, 2), Vector(3, 4)
a + b              # Vector(4, 6)
a == Vector(1, 2)  # True
```

**The rewrite.** When Python sees `a + b`, it turns it into a method call on the left object: `a.__add__(b)`. You never call `__add__` yourself; the `+` sign does. The same pattern covers much of the language:

| You write | Python calls |
|---|---|
| `a + b` | `a.__add__(b)` |
| `a == b` | `a.__eq__(b)` |
| `len(x)` | `x.__len__()` |
| `x[0]` | `x.__getitem__(0)` |
| `str(x)`, `print(x)` | `x.__str__()` |

**Built-in types work the same way.** `1 + 2` calls the integer's `__add__`, and `"a" + "b"` calls the string's `__add__`. That is why one `+` sign adds numbers but joins strings: each type brings its own method.

**When the method is missing.** A class without `__add__` gives `TypeError: unsupported operand type(s) for +`. Without `__len__`, `len(x)` gives `TypeError: object of type ... has no len()`. Nothing happens by magic: if the method isn't there, the operator doesn't work.

**Good habits**
- Make the operator mean what a reader expects: `+` should combine, not delete.
- Return a **new** object from `__add__` rather than changing `self`, as numbers do.
- Add `__repr__` so results are readable while you test.

> "Dunder methods are hooks Python calls for operators and built-ins: `a + b` becomes `a.__add__(b)`, `len(x)` becomes `x.__len__()`. Defining them is operator overloading; it lets your class behave like a built-in type."
