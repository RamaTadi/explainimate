A **class** is a blueprint. An **object** is one thing built from that blueprint. One `Dog` class can create many dogs, each with its own name.

Why care: "class vs object?" and "what is OOP?" are among the first questions in any Python interview, and every library you use is built from classes.

```python
class Dog:
    def __init__(self, name):
        self.name = name                 # each dog's own data

    def speak(self):
        return self.name + " says woof"

rex = Dog("Rex")
fido = Dog("Fido")
print(rex.speak())     # Rex says woof
print(fido.speak())    # Fido says woof
print(type(rex))       # <class '__main__.Dog'>
```

**Reading it.** `class Dog:` defines the blueprint. Inside it, a function is called a **method**: `speak` is something every dog can do. `__init__` is a special method that runs when a new dog is created and fills in its data; the next lesson covers it and `self` in detail.

**Making objects.** Calling the class like a function, `Dog("Rex")`, creates a new object, also called an **instance** of `Dog`. Each instance stores its own data as **attributes**: names attached to the object, reached with a dot, like `rex.name`.

**Each object has its own data.** `rex` and `fido` are separate objects. Change one and the other is untouched:

```python
rex.name = "Max"
print(fido.name)       # Fido
```

**Methods are shared.** `speak` is written once, on the class. When you call `rex.speak()`, Python runs that one function with `rex` as the dog it works on, so it reads `rex`'s name. `fido.speak()` runs the same code on `fido`.

**A useful picture:** the class is a cookie cutter; objects are the cookies. One cutter, many cookies, each with its own icing.

**OOP** (object-oriented programming) means organising code around objects like these, each bundling its data with the functions that work on that data. Instead of passing a dict of dog fields to loose functions, you ask the dog itself: `rex.speak()`.

> "A class is a blueprint that defines data and behaviour; an object is an instance created by calling the class. Each instance holds its own attribute values, while methods are defined once on the class and shared."
