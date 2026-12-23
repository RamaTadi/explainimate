A **decorator** is an object that wraps another object, offers the **same methods** as it, and adds something on the way. Because it looks just like the thing it wraps, decorators can be stacked.

Why care: "What is the decorator pattern?" and "decorator vs inheritance?" are common interview questions, and the idea shows up as logging, caching and retry wrappers in real code.

The problem: a coffee can have milk, sugar, cream, in any mix. With inheritance you write a subclass for every combination in advance: `CoffeeWithMilk`, `CoffeeWithMilkAndSugar`, `CoffeeWithDoubleMilk`... The list explodes.

With decorators, each extra is one small wrapper class:

```python
class Coffee:
    def cost(self):
        return 2.00

class Milk:
    def __init__(self, inner):
        self.inner = inner                   # the object being wrapped
    def cost(self):
        return self.inner.cost() + 0.50      # ask inside, then add

class Sugar:
    def __init__(self, inner):
        self.inner = inner
    def cost(self):
        return self.inner.cost() + 0.25

order = Sugar(Milk(Coffee()))
print(order.cost())    # 2.75
```

How it works:

1. `order.cost()` is called on the outer layer, Sugar.
2. Sugar asks its inner object, Milk, which asks its inner object, the Coffee.
3. The answers come back outward: Coffee says 2.00, Milk adds 0.50 to make 2.50, Sugar adds 0.25 to make 2.75.

Each layer does one small job and knows nothing about the others.

**Decorator vs inheritance.** Inheritance fixes the combinations when you write the code. Decorators use **composition**, building an object out of other objects, so the combinations are chosen while the program runs. Double milk is just `Milk(Milk(Coffee()))`, with no new class. The core `Coffee` never changes. The cost is many small objects, and a call passes through several layers, which can make debugging slower.

Python's `@decorator` syntax is the same idea for functions: a function that takes a function and returns a wrapper that adds behaviour around it.

> A decorator wraps an object with the same interface and adds behaviour before or after passing the call inward. Unlike subclassing, wrappers are stacked at run time in any combination, so a few small classes replace one class per combination.
