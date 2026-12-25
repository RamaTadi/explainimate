**Inheritance** lets you build a new class on top of an existing one. The new **child class** gets every method of the **parent class** for free, and can replace the ones it wants to change.

Why care: it is how you share code between related classes, and "what is inheritance, and what is overriding?" is a standard first question about classes.

```python
class Animal:
    def __init__(self, name):
        self.name = name
    def describe(self):
        return f"I am {self.name}"
    def speak(self):
        return "..."

class Dog(Animal):          # Dog inherits from Animal
    def speak(self):        # overrides Animal.speak
        return "Woof"

d = Dog("Rex")
d.describe()   # 'I am Rex'   found on Animal
d.speak()      # 'Woof'       found on Dog
Animal("Tom").speak()   # '...'
```

`Dog` defines only `speak`, yet `Dog("Rex")` works and `d.describe()` works. Both come from `Animal`.

**How Python finds a method.** When you write `d.describe()`, Python searches in order:
1. the object's own class, `Dog`;
2. then its parent, `Animal`;
3. then the parent's parent, and so on, up to `object`, the class every class inherits from.

It **stops at the first match**. `Dog` has no `describe`, so the search reaches `Animal` and finds it there.

**Overriding.** `d.speak()` finds `speak` on `Dog` first, so the search stops before it ever reaches `Animal`. A child method with the same name as a parent method **overrides** it. The parent is not changed: an `Animal` object still says `"..."`.

**"Is a".** Inheritance means "a Dog **is an** Animal", so `isinstance(d, Animal)` is `True`, and any code written for an `Animal` also accepts a `Dog`. Use inheritance only when that sentence is true.

**Shapes of inheritance.** One parent per class is **single** inheritance. A chain such as `Puppy(Dog)` → `Dog(Animal)` is **multilevel**: a `Puppy` inherits from both. A class can also list several parents, `class C(A, B)`, which is **multiple** inheritance; the search order then needs its own rules.

> "Inheritance makes a child class reuse its parent's methods: `class Dog(Animal)`. Method lookup checks the object's class first, then each parent, and stops at the first match, so a child method with the same name overrides the parent's."
