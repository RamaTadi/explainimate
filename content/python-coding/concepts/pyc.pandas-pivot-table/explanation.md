**Problem.** Turn a long table of sales into a grid: one row per month, one column per product. Add up rows for the same month and product, and show 0 where nothing was sold.

| month | product | sales |
|---|---|---|
| 2024-01 | pen | 10 |
| 2024-01 | mug | 4 |
| 2024-02 | pen | 7 |
| 2024-02 | mug | 6 |
| 2024-01 | pen | 5 |
| 2024-03 | pen | 9 |

`df` is a pandas **DataFrame**, a table with named columns.

```python
import pandas as pd

df = pd.DataFrame(
    [["2024-01", "pen", 10], ["2024-01", "mug", 4],
     ["2024-02", "pen", 7], ["2024-02", "mug", 6],
     ["2024-01", "pen", 5], ["2024-03", "pen", 9]],
    columns=["month", "product", "sales"])

wide = df.pivot_table(
    index="month",
    columns="product",
    values="sales",
    aggfunc="sum",
    fill_value=0)
print(wide)
```

```text
product  mug  pen
month            
2024-01    4   15
2024-02    6    7
2024-03    0    9
```

**The idea.** Each argument answers one question about the grid:

- `index`: what makes a **row**? Each different month.
- `columns`: what makes a **column**? Each different product.
- `values`: which numbers go **into the cells**?
- `aggfunc`: what if several rows land in the **same cell**? Add them up.
- `fill_value`: what if **no** row lands in a cell? Write 0. Without it the cell shows `NaN`, the marker for a missing value.

Turning rows into columns like this is called **pivoting**, or going from long to wide.

**Trap: forgetting `aggfunc`.** The default is the **average**, not the sum. January pens would show 7.5, halfway between 10 and 5. There is no error, and cells with a single row look right, so it is easy to miss.

**Alternative.** `df.pivot(...)` never combines rows. It stops with an error if two rows belong in the same cell. Use it when each cell must have one row at most and you want to be told if that is not true.

> "I use pivot_table with month as index, product as columns and sales as values. I set aggfunc='sum', because the default is the mean, and fill_value=0 for combinations with no sales."
