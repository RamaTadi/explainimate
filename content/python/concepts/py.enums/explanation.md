An **Enum** (short for enumeration, a list of named choices) is a class that defines a fixed set of named constants. Each constant is called a **member**.

Why care: code full of bare numbers like `if status == 2:` is hard to read and easy to break. "When would you use an Enum?" is a common question.

**The problem: magic numbers.** A **magic number** is a bare value whose meaning lives only in someone's head:

```python
if status == 2:     # 2 means... paid? shipped?
    send_receipt()
```

**The fix:** give the choices names in one place.

```python
from enum import Enum

class Status(Enum):
    PENDING = 1
    PAID = 2
    SHIPPED = 3

status = Status.PAID
if status == Status.PAID:
    send_receipt()
```

**What a member gives you.**

```python
Status.PAID.name     # 'PAID'
Status.PAID.value    # 2
Status(2)            # Status.PAID   look up by value
print(Status.PAID)   # Status.PAID   readable when printed
```

**Why it is safer than plain values.**

- **It is not its number.** `Status.PAID == 2` is `False`. A member equals only itself, so you cannot mix up a status with some unrelated 2.
- **Typos fail loudly.** `Status.PAYED` raises `AttributeError` right away. A misspelt string such as `"payed"` would silently never match.
- **The set is fixed and complete.** You can loop over every choice, and members cannot be reassigned:

```python
for s in Status:
    print(s.name)    # PENDING, PAID, SHIPPED
```

**Enum vs plain constants.** You could write `PAID = 2` at the top of a module. But that is still just the number 2: it can be compared with any number, it is not grouped with the other statuses, and you cannot loop over the set. An Enum makes the choices one type.

Use an Enum whenever a value must be one of a small, fixed set: an order status, a direction, a day of the week. The numbers behind the names rarely matter; the names do.

> "An Enum defines a fixed set of named members, like `Status.PAID`. It replaces magic numbers or strings: members read clearly, equal only themselves, can be iterated, and a typo raises an error instead of silently failing."
