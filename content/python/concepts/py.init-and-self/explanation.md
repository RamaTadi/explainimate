`__init__` is the method that sets up a new object's data. `self` is the object a method is working on. Together they answer "where does `rex.name` come from?"

Why care: "what is `__init__`?", "what is `self`?" and "is `__init__` a constructor?" are classic first questions.

```python
class Dog:
    def __init__(self, name, age):
        self.name = name          # store on the object
        self.age = age

    def speak(self):
        return self.name + " says woof"

rex = Dog("Rex", 3)
print(rex.name, rex.age)    # Rex 3
print(rex.speak())          # Rex says woof
```

**What `Dog("Rex", 3)` does**, step by step:

1. Python creates a brand-new, **empty** Dog object.
2. It calls `__init__`, passing that new object as the first argument, `self`, followed by your arguments: in effect `__init__(new_dog, "Rex", 3)`.
3. `self.name = name` stores the value **on the object** as an attribute. After these lines the object holds `name` and `age`.
4. `__init__` returns nothing. The call `Dog(...)` hands back the filled-in object, and `rex` now refers to it.

**`self` is just the object.** It is not a keyword, only the name everyone uses for the first parameter. When you call `rex.speak()`, Python passes `rex` in as `self`; it is the same as writing `Dog.speak(rex)`. That is how one `speak` method, shared by all dogs, reads the right dog's name.

**The classic mistake.** Inside `__init__`, writing `name = name` without `self.` only creates a local variable that disappears when `__init__` ends. The object never gets the attribute, and `rex.name` later raises `AttributeError`. Every value the object should keep must be written as `self.something = ...`.

**Is `__init__` a constructor?** Loosely, people call it that. Strictly, it is an **initializer**: the object has already been created by the time `__init__` runs, and its job is to fill in the starting data. That is also why it must not return a value.

> "Calling a class creates an empty object, then calls `__init__` with it as `self` to set its attributes, and returns it. `self` is the instance a method runs on: `obj.method()` is `Class.method(obj)`. `__init__` initialises; it doesn't create."
