**Lazy evaluation** means Spark does not run a transformation when you call it. It writes the step into a plan and waits until an action asks for a result.

Why care: "What is lazy evaluation and why does Spark use it?" is a top fresher question. The strong answer is: so Spark can see the whole plan before running it, and skip work.

**The example.**

```python
df  = spark.read.parquet("orders")
t   = df.withColumn("tax", df.amount * 0.18)
t   = t.filter(t.country == "IN")
out = t.select("city", "amount")
out.write.parquet("india_orders")    # the action
```

The first four lines return instantly and read no rows. Spark only builds a **plan**: read, add tax, filter, select.

**Why wait? Because the whole plan can be optimised.** When `write` runs, Spark's optimizer (the part that rewrites a plan into a faster one with the same result) looks at all four steps together and notices:
- `tax` is computed but the final `select` throws it away. So the **tax step is skipped entirely**.
- Only `city`, `amount` and `country` are needed. So Spark **reads only those three columns** from the Parquet files.
- The filter does not depend on `tax`. So it is **moved into the read**, and the reader can skip chunks of the file that hold no `IN` rows.

A system that ran each line immediately could not do this. On line 2 it would compute tax for every row, because it cannot know that line 4 will drop it.

**The result is the same, the work is less.** You write the steps in the order that reads naturally; Spark runs them in the order that is cheapest.

**The cost of laziness.**
- **Errors in the data show up late.** A value that cannot be parsed does not fail on the line that parses it. It fails when the action runs, so the error appears on `write` or `count()`.
- **Each action runs the plan again**, unless you cache the data.

> Transformations are only recorded in a plan; nothing runs until an action. Seeing the whole plan lets Spark's optimizer skip unused columns and steps and push filters into the read. The trade-off: data errors surface at the action.
