The **open/closed principle** (OCP), the O in SOLID, says code should be **open for extension, closed for modification**: you add new behaviour by **adding** new code, not by **editing** code that already works.

Why care: "Explain the open/closed principle" is a common OOP interview question.

Here is code that breaks it:

```python
import math

def area(shape):
    if shape.kind == "circle":
        return math.pi * shape.r ** 2
    elif shape.kind == "square":
        return shape.side ** 2
```

To support triangles you must open this function and add another `elif`. The same goes for every other `if`/`elif` on `kind` elsewhere in the program (drawing, saving, pricing…). Each edit touches working, tested code, and a slip can break circles and squares that were fine.

The fix uses **polymorphism**: one method call that runs a different implementation depending on the object's class.

```python
import math

class Shape:
    def area(self):
        raise NotImplementedError

class Circle(Shape):
    def __init__(self, r): self.r = r
    def area(self): return math.pi * self.r ** 2

class Square(Shape):
    def __init__(self, side): self.side = side
    def area(self): return self.side ** 2

def total_area(shapes):
    return sum(s.area() for s in shapes)
```

Adding a triangle is now one **new** class:

```python
class Triangle(Shape):
    def __init__(self, b, h): self.b, self.h = b, h
    def area(self): return self.b * self.h / 2

print(total_area([Square(2), Triangle(4, 3)]))   # 10.0
```

`total_area`, `Circle` and `Square` are untouched. The design is **open** (new shapes plug in) and **closed** (old code does not change).

| | `if`/`elif` on type | one class per shape |
|---|---|---|
| new shape | edit existing function(s) | add one class |
| risk to old cases | yes | none |

You cannot be closed against every possible change. Apply OCP where variation is real and repeated (new shapes, new payment methods), not to everything "just in case".

> Open/closed: open for extension, closed for modification. Replace type-checking `if` chains with polymorphism so a new case is a new class, and working code is never reopened.
