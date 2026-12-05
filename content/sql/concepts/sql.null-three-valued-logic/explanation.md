In SQL a condition has **three** possible answers: TRUE, FALSE and **UNKNOWN**. Any comparison with NULL gives UNKNOWN, and WHERE keeps a row **only when the answer is TRUE**.

Why care: "why does `x = NULL` return nothing?" and "what does `NULL = NULL` give?" are classic questions, and this rule silently drops rows in real reports.

```sql
-- employees(name, bonus): Asha 0 · Ben NULL · Chen 500
SELECT name FROM employees WHERE bonus = NULL;   -- no rows
SELECT name FROM employees WHERE bonus <> 0;     -- Chen
```

**Why.** NULL means "unknown". Is 0 equal to an unknown value? Nobody can say, so the answer is UNKNOWN. Is one unknown equal to another unknown? Again nobody can say: `NULL = NULL` is UNKNOWN, not TRUE. WHERE drops both FALSE and UNKNOWN rows, so `bonus = NULL` returns nothing, with no error. And Ben appears in **neither** `bonus = 0` nor `bonus <> 0`.

**AND, OR and NOT with UNKNOWN.** Ask: could the unknown value change the answer?
- `FALSE AND UNKNOWN` is **FALSE**: one false part is enough.
- `TRUE OR UNKNOWN` is **TRUE**: one true part is enough.
- `TRUE AND UNKNOWN`, `FALSE OR UNKNOWN` and `NOT UNKNOWN` stay **UNKNOWN**.

**The fix.** `IS NULL` and `IS NOT NULL` always answer TRUE or FALSE, never UNKNOWN. Say what you mean for missing values:

```sql
SELECT name FROM employees
WHERE bonus <> 0 OR bonus IS NULL;   -- Ben, Chen
```

Ben's row is now `UNKNOWN OR TRUE`, which is TRUE.

A good habit when checking a query: for every column in a condition, ask "what happens to the rows where this is NULL?" That one question catches most NULL bugs before they reach a report.

> "SQL has three-valued logic: comparisons with NULL, even NULL = NULL, are UNKNOWN, and WHERE keeps only TRUE rows. So `= NULL` returns nothing and `<> value` drops NULLs. I use IS NULL or IS NOT NULL, which are always true or false."
