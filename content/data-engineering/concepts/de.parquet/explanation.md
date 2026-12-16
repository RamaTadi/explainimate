**Parquet** is an open file format that stores a table **column by column**. It is the default file format for analytics data in data lakes, Spark, pandas and most warehouses.

Why care: "What is Parquet and why use it over CSV?" comes up in nearly every data engineering interview.

**Writing and reading one:**

```python
import pandas as pd

df = pd.DataFrame({
    "order_id": [101, 102, 103, 104, 105, 106],
    "customer": ["Ana", "Bo", "Cy", "Di", "Ed", "Flo"],
    "country":  ["PT", "US", "PT", "IN", "US", "PT"],
    "amount":   [30.0, 12.5, 8.0, 45.0, 20.0, 60.0],
})
df.to_parquet("orders.parquet", row_group_size=3)

total = pd.read_parquet("orders.parquet", columns=["amount"])["amount"].sum()
print(total)   # 175.5
```

**What is inside the file.** Three layers, from the outside in:

1. **Row groups.** The rows are cut into large batches. Here each batch holds 3 rows; real files use many thousands per group.
2. **Column chunks.** Inside each row group, every column's values are stored together: one chunk for `order_id`, one for `customer`, and so on. Each chunk is encoded and compressed on its own.
3. **The footer.** At the end of the file sits the metadata: the **schema** (column names and types), where each chunk starts, and statistics such as each chunk's **minimum and maximum** value.

**How a read works.** The reader opens the footer first. It learns where the `amount` chunks are, jumps straight to them, and never touches the other columns. That is columnar storage in practice.

**Why row groups at all?** A writer can buffer one group of rows in memory, then write it out. Several workers can read different row groups of one file in parallel. And the min/max statistics let a reader skip whole groups that cannot match a filter (a later lesson).

**Parquet vs CSV.**
- **Types are kept**: the schema lives in the footer, so nobody guesses whether `007` is text.
- **Smaller**: similar values sit together and compress well.
- **Faster analytics**: queries read only the columns they use.
- **Costs**: it is binary, so you cannot open it in a text editor. Files are written once and never edited in place; changing data means writing new files.

> Parquet is an open columnar file format: rows are split into row groups, each column stored as a compressed chunk, and a footer holds the schema and min/max stats. Readers fetch only the chunks they need, so it is smaller and much faster than CSV for analytics.
