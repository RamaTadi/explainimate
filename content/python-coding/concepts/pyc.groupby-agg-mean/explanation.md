**Problem.** Each row is one test. Return the average grade per student.

| name | grade |
|---|---|
| Ana | 90 |
| Ben | 70 |
| Ana | 80 |
| Cara | 60 |
| Ben | *missing* |
| Ana | 100 |

`grades` is a pandas **DataFrame**, a table with named columns.

```python
result = (grades
    .groupby("name")
    ["grade"]
    .mean())

print(result)
```

```text
name
Ana     90.0
Ben     70.0
Cara    60.0
Name: grade, dtype: float64
```

**The idea.** This pattern is called **split, apply, combine**.

1. **Split:** `groupby("name")` puts all rows with the same name into one group.
2. **Apply:** `["grade"]` picks the column, and `mean()` computes the average (the **mean**) inside each group.
3. **Combine:** the results come back as one row per student, sorted by name.

A missing grade is stored as `NaN`, the marker for a missing number. `mean()` skips it: it is not added to the sum **and** not counted. Ben's average is 70 / 1 = 70.

**Trap: filling missing grades with 0.** After `fillna(0)`, Ben's average becomes (70 + 0) / 2 = 35. That says Ben scored zero on a test, but the data only says we don't know the grade. Fill in 0 only if a missed test really counts as zero, and ask.

**Good to know.** The names become the row labels (the **index**) of the result. Write `groupby("name", as_index=False)` to keep `name` as a normal column.

**Listed in public interview-prep sources:** data analyst roles. Sources: [datacamp.com](https://datacamp.com/blog/top-python-pandas-interview-questions-and-answers), [analyticsvidhya.com](https://www.analyticsvidhya.com/blog/2021/05/popular-coding-questions-asked-in-data-science-interviews/).

> "I group by name, select the grade column and call mean. It skips missing values, so I ask whether a missing grade should be ignored or counted as zero."
