There are two ways for one class to reuse another's code. **Inheritance** says *is-a*: `ElectricCar` **is a** `Car`, so it extends `Car` and gets its methods. **Composition** says *has-a*: a `Car` **has an** engine, so it holds an engine object and calls it.

Why care: "Is-a vs has-a? Why prefer composition?" is a standard OOP (object-oriented programming) interview question.

Inheritance works well for one clear family. It breaks down when you use it to **mix independent features**. Suppose cars differ by engine (gas, electric) and by driver (a human, or self-driving software):

```
Car
├── GasCar
│   └── SelfDrivingGasCar
└── ElectricCar
    └── SelfDrivingElectricCar
```

Add a hybrid engine and you need `HybridCar` **and** `SelfDrivingHybridCar`. Every combination needs its own class: 3 engines × 2 drivers = 6 classes, and the self-driving code is copied into three of them. A new driver type multiplies the count again. The choice is also frozen: a `SelfDrivingGasCar` can never hand control to a human.

With composition, `Car` takes its parts in the constructor:

```python
class Car:
    def __init__(self, engine, driver):
        self.engine = engine      # has-a
        self.driver = driver      # has-a

    def drive(self):
        self.driver.steer()
        self.engine.run()

car = Car(ElectricEngine(), AutoPilot())
car.driver = HumanDriver()        # swap a part while running
```

Now you write one class per part: 3 engines + 2 drivers, combined freely. Each part is small and can be tested alone, and `Car` only relies on the methods it calls (`steer`, `run`), not on a parent's internal details.

| | inheritance | composition |
|---|---|---|
| relationship | is-a | has-a |
| reuse by | extending a parent | holding and calling a part |
| fixed when | the class is written | the object is built (can change later) |
| mixing features | one subclass per combination | one class per part |

"Prefer composition" is a default, not a ban. Use inheritance when the child truly is a kind of the parent and shares its behaviour (a `Square` shape is a `Shape`). Use composition for capabilities that vary independently or need swapping.

> Inheritance is is-a and reuses by extending; composition is has-a and reuses by holding parts. Prefer composition for mixing features: one class per part instead of one subclass per combination, and parts can be swapped at runtime.
