Two related ideas with similar names:

- **Dependency inversion** (the D in SOLID) is a **principle**: high-level code should depend on an **abstraction**, not on a concrete low-level class.
- **Dependency injection** (DI) is a **technique**: an object **receives** the things it depends on from outside, instead of creating them itself.

Why care: "DIP vs dependency injection? Why does DI help testing?" are common interview questions.

A **dependency** is anything a class needs to do its job. **High-level** code holds the business logic (total the sales); **low-level** code handles details (talk to MySQL).

Hard-wired:

```python
class ReportService:
    def __init__(self):
        self.db = MySQLDatabase()        # builds its own dependency
    def total(self):
        return sum(self.db.fetch_sales())
```

`ReportService` points straight at one concrete database. Problems:

- Testing `total()` needs a running MySQL server filled with the right data: slow and fragile.
- Switching to another database means editing `ReportService`.

**Inversion**: introduce an abstraction, a `Database` interface promising `fetch_sales()`. `ReportService` depends on `Database`, and `MySQLDatabase` implements it. The low-level class now points **up** at an abstraction the high-level side owns, instead of the high-level class pointing **down** at a detail. That flip is the "inversion".

**Injection**: hand the dependency in through the constructor:

```python
class ReportService:
    def __init__(self, db):              # given, not built
        self.db = db
    def total(self):
        return sum(self.db.fetch_sales())

class FakeDatabase:
    def fetch_sales(self):
        return [10, 20]

print(ReportService(FakeDatabase()).total())   # 30
```

Production code writes `ReportService(MySQLDatabase())` once, at start-up. The test passes a **fake** (a stand-in object with canned answers, often called a mock). It is fast, needs no server, and `ReportService` was never edited.

| | dependency inversion | dependency injection |
|---|---|---|
| kind | principle | technique |
| answers | *what* to depend on | *how* the dependency arrives |
| example | depend on `Database`, not `MySQLDatabase` | pass `db` into the constructor |

DI is the usual way to achieve DIP, but you can inject a concrete class too; the benefit comes from both together.

> Dependency inversion: high-level code depends on abstractions, not concrete details. Dependency injection: pass dependencies in instead of building them inside. Together they make code swappable and easy to test with fakes.
