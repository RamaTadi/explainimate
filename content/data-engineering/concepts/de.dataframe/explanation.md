A Spark **DataFrame** is a table with named columns, like a SQL table, whose rows are spread across many machines.

Why care: almost all Spark code today is DataFrame code, and "What is a DataFrame?" opens most Spark interviews.

**The smallest example.** An `orders` table with columns `id`, `city` and `amount`:

```python
df = spark.read.parquet("orders")
big = df.filter(df.amount > 100)
out = big.select("city", "amount")
out.show()
# +-----+------+
# | city|amount|
# +-----+------+
# | Pune|   250|
# |  Goa|   120|
# |Delhi|   300|
# +-----+------+
```

`spark` is the `SparkSession`, your entry point to Spark. `filter` keeps rows that match a condition; `select` keeps only the named columns.

**What makes it a DataFrame.**
- **Named, typed columns.** Every DataFrame has a **schema**: the list of column names and their types (`id` is a whole number, `city` is text). Spark always knows what each column holds.
- **Partitions.** The rows are cut into chunks called partitions. Each executor (a worker process) holds some partitions and runs `filter` and `select` on its own rows, in parallel with the others.
- **Not a local object.** Unlike a pandas table, a Spark DataFrame is not sitting in your program's memory. It describes data spread over the cluster and the steps to apply to it.

**The same logic in SQL.** You can write the query as SQL instead:

```sql
SELECT city, amount FROM orders WHERE amount > 100
```

Spark turns both versions into the same plan and runs it the same way, so neither is faster. Pick whichever reads better; you can even mix them, because a SQL query returns a DataFrame.

**Why the schema matters.** Because Spark knows the columns, it can plan smartly: for example it reads only `city` and `amount` from the file and never touches `id`.

**What about Datasets?** In Scala and Java there is also a **Dataset**: a DataFrame where each row is an object of a class you define, so type mistakes are caught before the program runs. In Python you only use DataFrames.

> A DataFrame is a distributed table with a schema: named, typed columns, with rows split into partitions across executors. You transform it with the DataFrame API or SQL; both compile to the same plan. A Dataset is the typed version in Scala and Java.
