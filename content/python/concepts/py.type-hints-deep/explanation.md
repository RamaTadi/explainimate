Simple hints like `x: int` cover one type. Real data is often a **container of** something, **one of several** types, or **possibly missing**. The `typing` vocabulary describes those cases, and a **type checker** such as mypy uses it to find bugs before the program runs.

Why care: `Optional` and `None` mistakes are among the most common crashes in Python code. "Are type hints enforced?" and "what is mypy?" are standard interview questions.

```python
from typing import Optional

def find_age(name: str, ages: dict[str, int]) -> Optional[int]:
    return ages.get(name)          # an int, or None if name is missing

def label(value: int | str) -> str:
    return f'#{value}'

print(label(3.5))                  # #3.5   runs fine anyway
age = find_age('bob', {'ana': 31})
print(age + 1)                     # TypeError at run time: age is None
```

**Containers: generics.** `list[str]` means "a list whose items are strings". `dict[str, int]` means "a dict with string keys and int values". A type with a slot for another type is called **generic**.

**Either type: Union.** `int | str` means "an int or a str". The older spelling is `Union[int, str]`.

**Maybe missing: Optional.** `Optional[int]` means "an int or `None`". It is exactly `int | None`. `ages.get(name)` returns `None` for a missing name, so the honest return type is `Optional[int]`.

**What mypy says.** mypy is a separate program that reads your code **without running it**. Run `mypy` on the file above and it reports two errors:
- `label(3.5)`: a float is not `int | str`.
- `age + 1`: `age` might be `None`, and `None + 1` is not allowed.

**What Python does.** Python **ignores** hints while running. `label(3.5)` prints `#3.5` with no complaint. `age + 1` only fails when `age` really is `None`, as a `TypeError`, maybe in production. mypy flagged it before the code ever ran.

**The fix.** Check before use:

```python
if age is not None:
    print(age + 1)     # mypy knows age is an int here
```

Inside the `if`, mypy **narrows** the type from `int | None` to `int`, so the error disappears.

> "`list[str]` and `dict[str, int]` describe contents, `int | str` is a Union, and `Optional[int]` means int or None. Python ignores hints at run time; mypy checks them before running and catches things like using an Optional without a None check."
