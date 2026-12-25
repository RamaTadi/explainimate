The **interface segregation principle** (ISP), the I in SOLID, says: **no class should be forced to depend on methods it does not use.** Prefer several small interfaces over one fat one.

Why care: "Explain ISP. Why avoid fat interfaces?" is a common OOP interview question.

An **interface** is a list of methods a class promises to provide. In Python you write one as an **abstract base class**: a class whose methods are marked `@abstractmethod`, so every subclass must implement them.

A fat interface:

```python
from abc import ABC, abstractmethod

class Machine(ABC):
    @abstractmethod
    def print(self, doc): ...
    @abstractmethod
    def scan(self, doc): ...
    @abstractmethod
    def fax(self, doc): ...

class SimplePrinter(Machine):
    def print(self, doc): ...
    def scan(self, doc):
        raise NotImplementedError     # forced to fake it
    def fax(self, doc):
        raise NotImplementedError
```

What goes wrong:

- `SimplePrinter` claims to be a `Machine` but can't keep two of its promises. Code holding a `Machine` calls `scan()` and **crashes at runtime**.
- The type no longer tells you what the object can really do.
- If `fax` changes its parameters, `SimplePrinter` must be edited and retested, though it never faxes. Unrelated code is **coupled**.

The fix is to split by **role**:

```python
class Printer(ABC):
    @abstractmethod
    def print(self, doc): ...

class Scanner(ABC):
    @abstractmethod
    def scan(self, doc): ...

class Fax(ABC):
    @abstractmethod
    def fax(self, doc): ...

class SimplePrinter(Printer): ...
class OfficeMachine(Printer, Scanner, Fax): ...
```

Each class implements only what it truly does, and fake methods disappear. A function that scans asks for a `Scanner`, so it can never be handed a printer that cannot scan. A change to `Fax` touches only the classes that fax.

| | one fat interface | small role interfaces |
|---|---|---|
| simple printer | fakes `scan`, `fax` | implements `Printer` only |
| calling `scan()` | may crash at runtime | only on real scanners |
| change to `fax` | every class edited | only fax classes |

ISP is single responsibility applied to interfaces: high cohesion for the promises a class makes.

> ISP: don't force classes to depend on methods they don't use. Split a fat interface into small role interfaces, so each class implements only what it really does and no method is faked.
