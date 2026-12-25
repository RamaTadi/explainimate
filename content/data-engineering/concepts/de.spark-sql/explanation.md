**Spark SQL** lets you query a DataFrame by writing plain SQL. You first give the DataFrame a name, called a **temp view**, and then refer to that name in your query.

Why care: many teams write their transformations in SQL, and "Can you run SQL in Spark? How?" is a common first-round question.

**The smallest example.**

```python
df = spark.read.parquet("orders")
df.createOrReplaceTempView("orders")

totals = spark.sql("""
    SELECT city, SUM(amount)
    FROM orders
    GROUP BY city
""")
totals.show()
```

`createOrReplaceTempView("orders")` tells Spark: inside this session, the word `orders` in a query means this DataFrame. If a view with that name already exists, it is replaced. `spark.sql(...)` runs the query.

**A temp view is only a name.**
- **No data is copied.** The view just points at the DataFrame and the steps that build it.
- **It lives only in this session.** A session is your running Spark program (`spark`, the `SparkSession`). When the program ends, the name is gone. Nothing is saved to storage; to keep a table for other jobs, you write the data out as a table.

**Same plan as the DataFrame API.** The query above does the same as:

```python
totals = df.groupBy("city").sum("amount")
```

Spark turns the SQL text and the DataFrame code into the **same plan** before anything runs. So neither is faster. Choose the one that is clearer for your team.

**You can mix them.** `spark.sql` returns a DataFrame. You can keep calling DataFrame methods on it, such as `totals.filter(...)`, or register it as another view and query it with more SQL. Many pipelines do exactly that: SQL for the readable joins and grouping, DataFrame code for the parts that are easier in Python.

> Yes: register the DataFrame with createOrReplaceTempView, then call spark.sql. A temp view is only a session-scoped name, no data is copied. SQL and the DataFrame API compile to the same plan, and spark.sql returns a DataFrame, so they mix freely.
