The fastest data to read is data you never read. Parquet lets a reader skip work in two directions: **columns** it does not need, and **row groups** that cannot match the filter.

Why care: "Why is selecting fewer columns faster on Parquet?" and "What is predicate pushdown?" are standard interview questions, and they explain most "why is my query slow?" answers.

**The query:**

```sql
SELECT customer, amount FROM orders WHERE amount > 500;
```

The file has 4 columns and 3 row groups, so 12 column chunks.

**1. Column pruning.** The query names only `customer` and `amount`. The footer says where every chunk sits, so the reader fetches those two columns and never touches `order_id` or `country`. 12 chunks become 6. (This is also called projection pushdown.)

**2. Predicate pushdown.** A **predicate** is the filter condition, here `amount > 500`. **Pushdown** means the query engine hands it down to the file reader, so it is applied *before* data is loaded. The footer stores each chunk's **minimum and maximum**:

| row group | amount min | amount max |
|---|---|---|
| 1 | 5 | 120 |
| 2 | 80 | 640 |
| 3 | 20 | 300 |

Groups 1 and 3 have a max of 500 or less, so no row in them can match. The reader skips them without reading a byte of their data. Only group 2 is read: 6 chunks become 2. Inside group 2, each row is still checked, because statistics skip whole groups, not single rows.

In pandas, both tricks are arguments:

```python
pd.read_parquet("orders.parquet",
                columns=["customer", "amount"],     # column pruning
                filters=[("amount", ">", 500)])     # predicate pushdown
#   customer  amount
# 0       Ed   640.0
```

**When pushdown fails.** Statistics only help if the ranges are narrow. If big orders are scattered across every row group, every group's max is above 500 and nothing can be skipped. The fix is to **sort or cluster** the data by the column you usually filter on before writing it. Then each row group covers a tight range, and most groups are skipped.

> Column pruning reads only the columns a query uses. Predicate pushdown sends the filter to the file reader, which uses each row group's min/max statistics to skip groups that cannot match. It works best when data is sorted by the filtered column.
