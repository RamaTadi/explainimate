In Python, classes are objects too, and every object has a type. The type of a class is called its **metaclass**. For ordinary classes it is the built-in `type`. So `type(42)` is `int`, and `type(int)` is `type`.

This explains what a `class` statement really does. It is also a classic "advanced Python" interview question, where the best answer includes when *not* to use one.

```python
class Point:
    x = 1

# does the same as:
Point = type('Point', (object,), {'x': 1})
```

**What a `class` statement does.** First Python runs the class body and collects the names it defines into a dictionary. Then it calls the metaclass, normally `type`, with the class name, the base classes and that dictionary. Whatever the metaclass returns is bound to the class name.

**Your own metaclass.** A metaclass is a class that inherits from `type`. Its `__new__` runs whenever a class using it is created, so it can register or check every class. Subclasses inherit their parent's metaclass.

```python
registry = {}

class Registered(type):
    def __new__(mcls, name, bases, ns):
        cls = super().__new__(mcls, name, bases, ns)
        registry[name] = cls
        return cls

class Plugin(metaclass=Registered): pass
class CsvPlugin(Plugin): pass    # registered automatically
```

**Usually, use something simpler.** `__init_subclass__`, a method on a base class that Python calls for every new subclass, does the same registry with no metaclass. For a single class, a **class decorator** is enough. Metaclasses are hard to combine with other libraries, so keep them for frameworks that really need them.

> "Classes are objects, and a metaclass is the class of a class; type is the default. A class statement runs the body into a dict, then calls the metaclass to build the class. For registering or checking subclasses I'd use __init_subclass__ or a class decorator first."
