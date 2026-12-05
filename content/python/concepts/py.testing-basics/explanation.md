A **unit test** is a small function that calls your code with a known input and checks the answer. If the check holds, the test **passes**; if not, it **fails** and tells you what went wrong.

Why care: tests prove your code works today and warn you the moment a change breaks it. Interviewers ask "what is a unit test?" and "`unittest` vs `pytest`?", and expect you to write tests for your answers.

```python
# prices.py
def add_tax(price, rate=0.2):
    if price < 0:
        raise ValueError('price must not be negative')
    return round(price * (1 + rate), 2)
```

```python
# test_prices.py
import pytest
from prices import add_tax

def test_adds_tax():
    assert add_tax(100) == 120

def test_zero_rate():
    assert add_tax(50, rate=0) == 50

def test_negative_raises():
    with pytest.raises(ValueError):
        add_tax(-1)

def test_wrong():
    assert add_tax(10) == 11      # a mistake, on purpose
```

Running `pytest` in that folder prints `...F` and `1 failed, 3 passed`, then shows the failure: `assert 12.0 == 11`.

**The check: `assert`.** `assert condition` does nothing if the condition is true. If it is false, it raises `AssertionError`. A test **passes** if it finishes without any exception and **fails** if anything is raised.

**What pytest does.** pytest is a popular testing tool you install with pip. It **collects** tests: every file named `test_*.py` and every function in it named `test_*`. It runs each test **separately**, so one failure does not stop the rest, and prints a dot for each pass and `F` for each failure. For failures it shows the actual values, here that `add_tax(10)` returned `12.0`.

**Testing errors.** `with pytest.raises(ValueError):` passes only if the code inside raises that error. It is the test version of `try`/`except`.

**unittest, the built-in option.** Python ships with `unittest`. Tests are methods in a class that inherits from `unittest.TestCase`, and checks use methods such as `self.assertEqual(a, b)`. It needs more boilerplate; pytest uses plain functions and plain `assert`, and can run unittest tests too.

> "A unit test calls one piece of code with a known input and asserts the result. pytest collects `test_*` functions, runs each separately and reports passes and failures with the actual values; unittest is the built-in, class-based alternative."
