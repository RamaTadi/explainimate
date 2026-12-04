**Polymorphism** ("many forms") means the same call works on objects of different types, and each object answers in its own way.

Why care: it is why one loop or function can handle many kinds of objects without a chain of `if type(x) == ...` checks. "What is polymorphism, and what is duck typing?" is a standard question about classes.

```python
class Animal:
    def speak(self):
        return "..."

class Dog(Animal):
    def speak(self):
        return "Woof"

class Cat(Animal):
    def speak(self):
        return "Meow"

class Robot:                 # not an Animal at all
    def speak(self):
        return "Beep"

for x in [Dog(), Cat(), Robot()]:
    print(x.speak())         # Woof, Meow, Beep
```

**How it works.** The loop writes `x.speak()` once. Each time it runs, Python looks up `speak` on **that object's own class**, so a `Dog` runs `Dog.speak` and a `Cat` runs `Cat.speak`. Overriding a parent's method is one way to get this.

**Duck typing.** "If it walks like a duck and quacks like a duck, it is a duck." Python **never checks the class** of `x` before the call. It only asks, at the moment the call runs, "does this object have a `speak` method?" That is why `Robot` works even though it does not inherit from `Animal`. An object with no `speak` fails only when called:

```python
class Rock:
    pass

Rock().speak()   # AttributeError: 'Rock' object has no attribute 'speak'
```

**You already use it.** `len("abc")`, `len([1, 2])` and `len({"a": 1})` are one call working on a string, a list and a dict. `+` adds numbers but joins strings. Each type supplies its own behavior.

**Why it is useful.** Code is written against **what an object can do**, not what it is. You can add a new class with a `speak` method later, and the loop works without changes.

**The trade-off.** Since nothing is checked up front, a missing method shows up as an error only when that line runs. Tests, and optional type hints checked by a tool, catch these mistakes earlier.

> "Polymorphism is one interface, many implementations: `x.speak()` runs whichever `speak` belongs to `x`'s class. Python uses duck typing: it doesn't check types, only that the method exists when called, so unrelated classes work too."
