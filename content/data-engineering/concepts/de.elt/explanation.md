**ELT** stands for **extract, load, transform**. It moves the same data as ETL but swaps the last two steps: raw data is loaded into the warehouse first, and the transform runs afterwards, **inside the warehouse**, usually as SQL.

Why care: "What is ELT, and how is it different from ETL?" is asked in almost every data engineering interview, and ELT is how most modern cloud warehouse teams work.

**ETL, recap.** Extract, then clean the data on the pipeline's own machine, then load only the clean rows. The warehouse never sees the raw data.

**ELT, step by step.**

1. **Extract** the orders from the source.
2. **Load** them as they are into a raw table, `raw.orders`: amounts still text, a `"N/A"` included.
3. **Transform** with SQL that the warehouse itself runs:

```sql
CREATE TABLE orders AS
SELECT CAST(id AS INT) AS id,
       CAST(amount AS DECIMAL(10, 2)) AS amount,
       UPPER(country) AS country
FROM raw.orders
WHERE amount <> 'N/A';
-- orders: (1, 12.50, IN), (3, 30.00, IN)
```

Now the warehouse holds both the raw table and the clean one.

**Why ELT became popular.**

- **The warehouse is the strongest machine you have.** Cloud warehouses can add compute for a big transform and release it afterwards, so a separate transform server is often unnecessary.
- **Storage is cheap**, so keeping the raw copy costs little.
- **A changed rule is just a re-run.** Suppose `"N/A"` turns out to mean a free order. You edit the SQL and rebuild `orders` from `raw.orders`. In ETL the raw rows were never kept, so you would have to extract from the source again, if it still has them.
- **Transforms are SQL in one place**, which analysts can read and change. Tools such as dbt organise these SQL transforms.

**Judgment for interviews:** ELT does not mean "no checks before load". Data is still given a basic shape on the way in, and sensitive fields may be masked before they ever land. When to choose which is the next lesson.

> ELT extracts data, loads it raw into the warehouse, then transforms it there with SQL. ETL transforms before loading. ELT took over because cloud warehouses have elastic compute and cheap storage, and keeping raw data lets you re-run transforms when rules change.
