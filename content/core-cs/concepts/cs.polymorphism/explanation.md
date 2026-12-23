**Polymorphism** means "many forms": one call, such as `shape.area()`, runs different code depending on the object it is made on.

Why care: "What is polymorphism, and what are its two kinds?" is asked in nearly every object-oriented programming round. It is also what lets you add new kinds of objects without rewriting old code.

```python
class Shape:
    def area(self): return 0

class Square(Shape):
    def __init__(self, side): self.side = side
    def area(self): return self.side * self.side

class Circle(Shape):
    def __init__(self, r): self.r = r
    def area(self): return 3.14 * self.r * self.r

for sh in [Square(2), Circle(1)]:
    print(sh.area())      # 4, then 3.14
```

The loop is written once and never checks "is this a square?". Each child class **overrides** `area`: it replaces the parent's version with its own. When the line `sh.area()` runs, the language looks at the object's **actual class** and runs that class's method. Add a `Triangle` class tomorrow and the loop works unchanged.

There are two kinds:

**Runtime polymorphism** (also called dynamic): the choice is made *while the program runs*, from the object's real class. It comes from **overriding**. This is the kind shown above, and the one interviewers care about most.

**Compile-time polymorphism** (also called static): several methods share a name but take different parameters. This is **overloading**. The compiler, the tool that checks and translates code before it runs, picks the version from the argument types:

```java
int add(int a, int b)          { return a + b; }
double add(double a, double b) { return a + b; }

add(2, 3);       // compiler picks the int version
add(2.5, 1.5);   // compiler picks the double version
```

Python has no compile-time overloading: defining a second method with the same name simply replaces the first. Python gets all its polymorphism at run time, and any object that has an `area` method works in the loop, even without a shared parent class.

> Polymorphism lets one interface take many forms. Compile-time polymorphism is overloading: the compiler picks a method by its argument types. Runtime polymorphism is overriding: the object's actual class picks the method while the program runs.
