The **single responsibility principle** (SRP), the S in SOLID, says: **a class should have one reason to change.**

Why care: "Explain SRP with an example" is a standard OOP interview question.

A **reason to change** is a source of change requests: usually one job, owned by one group of people. Look at this class:

```python
class Invoice:
    def total(self): ...          # billing rules   (finance asks for changes)
    def send_email(self, to): ... # email wording   (marketing asks)
    def save(self): ...           # database code   (operations asks)
```

Three groups can ask for changes to the same class, so it has three reasons to change. What goes wrong:

- Marketing wants new email wording. You edit a file that also holds the tax maths and the database code. A slip in one part can break another.
- The whole class must be retested and redeployed for a one-line wording change.
- Two developers working on different concerns edit the same class at the same time and collide.
- Testing `total()` drags in an email server and a database.

The fix is to **split by responsibility**:

```python
class InvoiceCalculator:
    def total(self, invoice): ...

class InvoiceMailer:
    def send(self, invoice, to): ...

class InvoiceRepository:          # a "repository" stores and loads objects
    def save(self, invoice): ...
```

`Invoice` itself now just holds the data. When marketing changes the wording, only `InvoiceMailer` changes. The calculator can be tested with no database or email server at all.

This is **high cohesion** in practice: each class holds things that change together, for the same reason.

Two common misreadings:

| misreading | actually |
|---|---|
| "one responsibility = one method" | a class can have many methods about the same job |
| "split everything as small as possible" | split only where the reasons to change differ |

Splitting too finely scatters one idea across many tiny classes, which is just as hard to change.

> SRP: a class should have one reason to change, meaning one job for one group of people. A class that calculates, emails and saves has three; split it into a calculator, a mailer and a repository so each change touches one small class.
