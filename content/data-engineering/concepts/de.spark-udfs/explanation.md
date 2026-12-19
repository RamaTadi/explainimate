A **UDF** (user-defined function) is your own Python function that Spark applies to a column, row by row. It is flexible, but usually much slower than a **built-in function** that does the same job.

Why care: "What is a UDF and what does it cost?" is a common interview follow-up, and replacing a UDF with a built-in is one of the easiest speed-ups in PySpark.

**The example.** Two ways to uppercase a name:

```python
from pyspark.sql import functions as F

@F.udf("string")
def shout(s):
    return s.upper() if s else None

df.select(shout("name"))     # Python UDF
df.select(F.upper("name"))   # built-in: same result, much faster
```

**Why the built-in is fast.** Spark's engine runs in the **JVM** (the Java virtual machine, the runtime the executors use). `F.upper` is an expression the engine knows. It runs right where the rows already are, on Spark's compact binary row format, and can be fused with neighbouring steps into one generated function.

**Why the UDF is slow.** Your Python function cannot run inside the JVM. So for every row, Spark must:
1. convert the row out of its internal format,
2. send it to a separate **Python worker process**,
3. call your function once for that row,
4. send the result back and convert it again.

That trip across the **language boundary**, plus one Python call per row, costs far more than the uppercase itself.

**It is also a black box.** The **Catalyst** optimizer cannot see inside a UDF. It cannot simplify it, push a filter on its result down to the scan, or estimate what it returns.

**The rule of thumb.**
1. Use a **built-in function** or SQL expression whenever one exists (there are hundreds).
2. If you must write Python, use a **pandas UDF** (vectorized UDF): it sends large batches in a columnar format and works on whole columns at once, so the per-row cost mostly disappears.
3. Use a plain row-by-row Python UDF last.

> A UDF runs custom Python on each row. Built-ins run inside the JVM on Spark's binary rows and the optimizer understands them; a Python UDF ships every row to a Python worker and back, one call per row, and is a black box to Catalyst. Prefer built-ins, then pandas UDFs.
