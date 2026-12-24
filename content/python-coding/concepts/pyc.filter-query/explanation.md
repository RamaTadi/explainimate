**Problem.** Keep the rows where `name` is John **or** `marks` is above 90. Solve it in two ways.

| name | marks |
|---|---|
| John | 72 |
| Priya | 95 |
| John | 93 |
| Omar | 88 |
| Mei | 90 |

`df` is a pandas **DataFrame**, a table with named columns.

```python
# 1. boolean mask
mask = (df["name"] == "John") | (df["marks"] > 90)
print(df[mask])

# 2. query
print(df.query('name == "John" or marks > 90'))
```

Both print the same:

```text
    name  marks
0   John     72
1  Priya     95
2   John     93
```

**The idea.** A comparison on a column does not give one answer. It gives a whole column of `True` and `False`, one per row. That column is a **boolean mask**. `|` combines two masks row by row: the result is `True` if at least one side is. `df[mask]` keeps the rows where the mask is `True`.

John with 93 passes both tests but appears once, because each row is kept or dropped a single time. Mei has exactly 90, which is not **above** 90.

`query` takes the same condition as text. Column names are written without quotes, and you may use the words `or` and `and`.

**Trap: `or` and missing brackets.** With masks, use `|` for "or", `&` for "and" and `~` for "not". Python's `or` wants a single true or false, so it stops with "The truth value of a Series is ambiguous". And put **each comparison in brackets**: `|` is worked out before `==` and `>`, so without them pandas tries to combine `"John"` with the marks and raises an error.

**Which one?** `query` reads well for long conditions. Masks work with any Python expression and with any column name.

> "I build one mask per condition, each in brackets, combine them with the | operator, and index the DataFrame with it. query does the same with a text condition."
