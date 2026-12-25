**Coupling** and **cohesion** are two ways to judge how code is split up. Here a **module** means any unit of code: a class, a file or a package.

- **Coupling** is about the links *between* modules: how much one depends on another's details. Low coupling is good.
- **Cohesion** is about the inside *of one* module: how closely its parts belong together. High cohesion is good.

Why care: "What does high cohesion, low coupling mean?" is a common OOP interview question.

Here is a design that gets both wrong:

```python
class Utils:                       # low cohesion: unrelated jobs
    def send_email(self, to, text): ...
    def compute_tax(self, amount): ...
    def parse_csv(self, path): ...

class Orders:
    def total(self, checkout):
        items = checkout._cart._items          # reaches into internals
        subtotal = sum(i.price for i in items)
        return subtotal * 1.2                  # part of the tax rule, copied here
```

`Utils` mixes email, tax and file parsing: nothing connects them. `Orders` reads private fields of another class (the leading `_` means "internal, do not touch") and repeats part of the tax rule (the 1.2 is illustrative). Now the tax rule changes. You must find every place that knows about tax: `Utils`, `Orders`, and anything else that copied it. Change `Checkout`'s internals and `Orders` breaks too. A change **ripples**.

The fix:

```python
class Tax:                       # high cohesion: one job
    def tax_for(self, amount): ...

class Orders:
    def __init__(self, tax):
        self.tax = tax
    def total(self, subtotal):
        return subtotal + self.tax.tax_for(subtotal)   # one small link
```

Split the grab bag into focused classes (`Tax`, `Email`, `CsvReader`), and let others use them only through a few small methods such as `tax_for`. Now a new tax rule means editing `Tax` alone: `Orders` still calls `tax_for` and never notices.

| | coupling | cohesion |
|---|---|---|
| looks at | links between modules | the inside of one module |
| aim for | low: few, narrow links | high: one clear purpose |
| warning sign | reading another's internals; many links | a "Utils" or "Manager" doing everything |

Coupling can never be zero, since classes must work together. The goal is few, deliberate links through small, stable methods.

> Coupling is how much modules depend on each other's details; cohesion is how focused one module is. Aim for low coupling and high cohesion, so each change stays inside one class instead of rippling.
