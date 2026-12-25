**SOLID** is an acronym for five design principles for object-oriented code. They share one goal you already know: **low coupling and high cohesion**, so that a change stays inside one small place instead of rippling through the code.

Why care: "What is SOLID?" is one of the most common OOP interview questions. This is the map; each letter has its own lesson.

| letter | principle | in one line |
|---|---|---|
| **S** | Single responsibility | A class has **one reason to change**. |
| **O** | Open/closed | Add new behaviour by **adding** code, not by editing working code. |
| **L** | Liskov substitution | A subclass must work **anywhere its parent is expected**. |
| **I** | Interface segregation | Many **small interfaces** beat one fat one. |
| **D** | Dependency inversion | Depend on an **abstraction**, not on a concrete class. |

One small before/after sketch for each:

- **S**: an `Invoice` class calculates totals, sends emails and saves to the database: three reasons to change. Split it into three focused classes.
- **O**: `area(shape)` is a long `if`/`elif` chain over shape types, and every new shape means editing it. Instead, each shape class has its own `area()`; a `Triangle` is just a new class.
- **L**: `Square` inherits from `Rectangle` but changes its width whenever you set its height, so code that sets width 5 and height 4 expects area 20 and gets 16.
- **I**: an **interface** (a list of methods a class promises to provide) called `Machine` demands `print`, `scan` and `fax`, so a simple printer must fake `scan` and `fax`. Split it into `Printer`, `Scanner` and `Fax`.
- **D**: `ReportService` creates a `MySQLDatabase` inside itself, so it cannot run without MySQL. Instead it depends on a `Database` abstraction, and the real database or a test fake is **passed in** (that passing-in is called dependency injection).

How they connect: S and I keep each piece small and focused (cohesion). O, L and D let pieces be swapped or added without touching the code that uses them (low coupling). SOLID is guidance for judgment, not law: applying every letter to a tiny script only adds classes.

> SOLID: Single responsibility (one reason to change), Open/closed (extend without editing), Liskov substitution (subclasses keep the parent's promises), Interface segregation (small interfaces), Dependency inversion (depend on abstractions). Together they keep changes local.
