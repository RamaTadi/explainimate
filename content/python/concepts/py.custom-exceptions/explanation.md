A **custom exception** is your own error type: a class that inherits from `Exception`. It names a problem in your program's own words, so callers can catch exactly that problem.

Why care: built-in errors like `ValueError` are vague about *what* went wrong. "How do you create a custom exception?" is a common question, and a good answer shows you know how catching follows the class tree.

```python
class PaymentError(Exception):
    """Something went wrong with a payment."""

class DeclinedError(PaymentError):
    def __init__(self, balance, amount):
        super().__init__(f"need {amount}, have {balance}")
        self.balance = balance
        self.amount = amount

def pay(balance, amount):
    if amount > balance:
        raise DeclinedError(balance, amount)
    return balance - amount

try:
    pay(50, 80)
except DeclinedError as e:
    print("Declined:", e)        # Declined: need 80, have 50
    print(e.amount - e.balance)  # 30
```

**The smallest version** is one line: `class PaymentError(Exception): pass`. Nothing else is required. The class body can be just a docstring, a short description in quotes.

**How it works.** `raise DeclinedError(...)` creates an object of your class and throws it. An `except` clause catches an error when it **is an instance of** the named class, including child classes. So this error is caught by:
- `except DeclinedError`: its own name;
- `except PaymentError`: its parent;
- `except Exception`: its grandparent.

**Carrying data.** A custom exception is a normal class, so it can store useful values as attributes, like `e.amount` above. Passing a message to `super().__init__(...)` sets the text shown by `print(e)` and in the error report.

**Good habits**
- Inherit from `Exception`, never `BaseException`. Then `except Exception` still catches it, and Ctrl+C keeps working.
- Give a library or module **one base class** (`PaymentError`) with specific children (`DeclinedError`, `CardExpiredError`). Callers can catch one specific problem, or every payment problem with one clause.
- End names in `Error`, like the built-ins.
- Create one only when a caller would handle it differently; otherwise a built-in such as `ValueError` is fine.

> "Subclass `Exception`, usually through one base class for your module, raise it with a clear message, and add attributes for useful data. Callers can then catch the specific error or the whole family through the parent class."
