There are two ways for one class to reuse another. **Inheritance** says "is-a": a `Square` is a `Shape`. **Composition** says "has-a": a `Car` has an `Engine`, kept as a part.

Why care: "What is the difference between is-a and has-a, and when do you prefer composition?" is a common design question.

**Inheritance, used wrongly:**

```python
class Engine:
    def start(self):
        return "vroom"

class Car(Engine):     # says: a Car IS an Engine
    pass

Car().start()          # 'vroom'
```

It runs, but the model is wrong. A car is not an engine. `Car` now carries every `Engine` method, and its engine is fixed when the class is written. An electric car would need another subclass.

**Composition:** the car keeps an engine object in an attribute and hands the work to it. Handing work to a part like this is called **delegation**.

```python
class Car:
    def __init__(self, engine):
        self.engine = engine          # a Car HAS an Engine
    def start(self):
        return self.engine.start()    # delegate

class ElectricEngine:
    def start(self):
        return "hum"

Car(Engine()).start()           # 'vroom'
Car(ElectricEngine()).start()   # 'hum'
```

**What composition gives you.**

- **Swappable parts.** Any object with a `start()` method works as the engine. No new `Car` class is needed.
- **A smaller surface.** `Car` shows only the methods it chooses, not everything the engine has.
- **Easier tests.** You can pass in a fake engine that just records calls.

**When inheritance is right.** Use it when the child truly is a kind of the parent and should work anywhere the parent is expected. A `Square` is a `Shape`, so code that handles any `Shape` can take a `Square`. Ask: "Is a B really an A, everywhere an A is used?" If the honest answer is "B has an A" or "B uses an A", compose.

> "Inheritance models is-a and shares behaviour through the class tree; composition models has-a, holding a part and delegating to it. I prefer composition because parts can be swapped and tested, and use inheritance only for true is-a relationships."
