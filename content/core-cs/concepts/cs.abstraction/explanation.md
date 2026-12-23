**Abstraction** means showing only *what* something does and hiding *how* it does it.

Why care: "What is abstraction, and how is it different from encapsulation?" is one of the most asked object-oriented programming questions. Abstraction is also what keeps large programs understandable.

Think of driving. You use a steering wheel and two pedals. Fuel injection, spark plugs and gears are hidden. You don't need to know them to drive, and you shouldn't have to.

A class does the same with its methods:

```python
class Car:
    def drive(self, speed):          # what the driver sees
        self._inject_fuel(speed)
        self._fire_spark_plugs()
        self._shift_gear(speed)
        print("driving at", speed)

    def _inject_fuel(self, speed): ...     # hidden details
    def _fire_spark_plugs(self): ...
    def _shift_gear(self, speed): ...

car = Car()
car.drive(60)    # driving at 60
```

The caller only knows `drive(speed)`. That small set of methods is the class's **interface**: the part other code is allowed to rely on. The helper methods start with an underscore, the Python signal for "internal, not for you".

Why it pays off:

- **Simpler callers.** Code that uses `Car` thinks in terms of "drive", not twenty engine steps.
- **Freedom to change.** Replace the petrol engine with an electric motor inside `drive`. Every caller still writes `car.drive(60)` and keeps working.

Abstraction vs encapsulation, the classic follow-up:

- **Abstraction** hides **complexity**. It is a design choice about what to show: pick a small, meaningful interface.
- **Encapsulation** hides **data**. It is the mechanism that protects an object's fields behind methods, using access modifiers such as `private`.

They work together: encapsulation is one of the tools you use to build a clean abstraction. Many languages also offer abstract classes and interfaces as a formal way to write the "what" without the "how"; that is its own lesson.

> Abstraction exposes what an object does through a small interface and hides how it works. It hides complexity, while encapsulation hides data; together they let callers stay simple and internals change freely.
