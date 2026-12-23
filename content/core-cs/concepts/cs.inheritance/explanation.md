**Inheritance** lets you build a new class from an existing one. The new class, the **child** (or subclass), gets all the fields and methods of the **parent** (or superclass) and adds or changes only what is different.

Why care: "What is inheritance, what types exist, and why is multiple inheritance a problem?" is a standard fresher question.

```python
class Animal:
    def __init__(self, name):
        self.name = name
    def eat(self):
        return self.name + " eats"

class Dog(Animal):            # Dog inherits from Animal
    def bark(self):
        return self.name + " barks"

d = Dog("Rex")
print(d.eat())    # Rex eats    (inherited)
print(d.bark())   # Rex barks   (added)
```

`Dog` never defines `__init__` or `eat`, yet both work. When you call `d.eat()`, the language looks for `eat` in `Dog` first, doesn't find it, and moves up to `Animal`. Inheritance models an **"is-a"** relationship: a dog *is an* animal, so it can do everything an animal can.

**Types of inheritance** (by shape):

- **Single**: one child, one parent (`Dog` from `Animal`).
- **Multilevel**: a chain (`Puppy` from `Dog` from `Animal`).
- **Hierarchical**: several children share one parent (`Dog` and `Cat` from `Animal`).
- **Multiple**: one child, two or more parents.
- **Hybrid**: a mix of the above.

**The diamond problem.** Say `B` and `C` both inherit from `A`, both replace its `greet` method with their own, and `D` inherits from both `B` and `C`. Now `D().greet()` is ambiguous: should it run `B`'s version or `C`'s? The class graph looks like a diamond, hence the name.

Languages answer differently:

- **Java and C#** forbid a class from having two parent classes. A class may still implement many interfaces.
- **C++** allows it but makes you say which parent's method you mean.
- **Python** allows it and searches in a fixed order, child first, then parents left to right: `D`, `B`, `C`, `A`. So `D().greet()` runs `B`'s version.

Inheritance is powerful but couples the child tightly to the parent, so use it only for genuine is-a relationships.

> Inheritance lets a child class reuse and extend a parent class's fields and methods, modelling an is-a relationship. Multiple inheritance risks the diamond problem, which Java avoids by banning it for classes and Python resolves with a fixed search order.
