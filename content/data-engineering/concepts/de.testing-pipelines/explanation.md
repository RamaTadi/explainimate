A data pipeline can break in two ways: **the code is wrong**, or **the data changes** under it. Good testing covers both, in three layers shaped like a pyramid.

Why care: "How do you test a data pipeline?" is a standard interview question. Naming only unit tests is the classic weak answer.

**1. Unit tests: many, fast, on every code change.** A **unit test** runs one small piece of code, here one transform, on tiny hand-made input and checks the result.

```python
def net_amount(gross, refund):
    return gross - (refund or 0)   # without "or 0", a None refund crashes

def test_null_refund():
    assert net_amount(100, None) == 100
```

Run with `pytest`, it fails on the buggy version, `gross - refund`, with a `TypeError`, and passes after the fix. Unit tests catch **logic bugs** in seconds.

**2. Data tests: on every pipeline run.** A **data test** checks the real output after each run, like the validation checks you already know: `order_id` is unique, `net_amount` is never null, today's row count is close to yesterday's. If one fails, the run stops before the data is published, and someone is alerted.

Why both? Suppose upstream starts sending every order twice. Your code did not change, so every unit test still passes: their inputs are hand-made. Only the uniqueness data test sees the duplicates.

**3. Staging runs: few, slow, before each release.** A **staging environment** is a separate copy of production: its own tables, with a sample of real-like data. You run the whole pipeline there end to end. It catches problems *between* steps: a wrong table name, a missing permission, one task writing a column the next task does not expect, a query too slow on real volumes.

The shape is a **pyramid**: many fast unit tests at the bottom, data tests on every run, a few slow staging runs at the top.

> I unit test each transform on small hand-made inputs, including nulls and duplicates. Data tests check the real output on every run, because data changes even when code does not. A staging run tests the whole pipeline before release.
