Object-oriented programming (OOP) is a way of building programs out of objects: bundles of data plus the methods that work on it. It rests on **four pillars**: four ideas that make classes worth using.

Why care: "What are the four pillars of OOP?" is one of the most common fresher questions. A one-line definition plus a tiny example for each is the answer interviewers want.

**1. Encapsulation**: keep an object's data and the methods that change it together, and stop outside code from touching the data directly. A bank account lets you call `deposit(50)`, and the method can refuse a negative amount. Outside code cannot set the balance to anything it likes.

**2. Abstraction**: show *what* an object does and hide *how*. A driver calls `car.drive()` without knowing about fuel injection or gears. Users depend on a small, simple surface.

**3. Inheritance**: a new class (the child) is built from an existing class (the parent) and gets its fields and methods for free. `class Dog(Animal)` reuses everything an animal can do and adds `bark`.

**4. Polymorphism** ("many forms"): the same call does the right thing for each kind of object.

```python
class Square:
    def __init__(self, side): self.side = side
    def area(self): return self.side * self.side

class Circle:
    def __init__(self, r): self.r = r
    def area(self): return round(3.14 * self.r * self.r, 2)

for shape in [Square(2), Circle(1)]:
    print(shape.area())     # 4, then 3.14
```

The loop never asks "which kind of shape is this?". Each object runs its own `area`.

How they fit together: encapsulation and abstraction are about **hiding** (data and complexity). Inheritance and polymorphism are about **reuse and flexibility** (share code, then let each class behave in its own way). Each pillar has its own lesson; this one is the map.

> The four pillars are encapsulation (bundle data with the methods that guard it), abstraction (expose what, hide how), inheritance (a child class reuses a parent's code) and polymorphism (one call runs each object's own version).
