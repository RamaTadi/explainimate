SQL has a few small tools for NULL: **IS NULL** tests for it, **COALESCE** replaces it, and **NULLIF** creates it on purpose.

Why care: "how do you replace NULL with 0?" and "COALESCE vs IFNULL?" are common first-round questions, and these functions fix most NULL bugs in reports.

```sql
-- contacts(name, mobile, landline)
-- Asha '98-111' NULL · Ben NULL '22-555'
-- Chen NULL NULL     · Dana ''   '22-777'
SELECT name FROM contacts WHERE mobile IS NULL;   -- Ben, Chen

SELECT name,
  COALESCE(mobile, landline, 'none') AS phone
FROM contacts;
-- Asha 98-111 · Ben 22-555 · Chen none · Dana ''
```

**IS NULL / IS NOT NULL** test whether a value is missing. They always answer true or false. Dana is not found by `mobile IS NULL`, because `''` (the empty string) is a real value.

**COALESCE(a, b, ...)** returns the **first value that is not NULL**, reading left to right. Asha gets her mobile, Ben falls back to his landline, and Chen falls all the way to `'none'`. The everyday use is `COALESCE(bonus, 0)` to show 0 instead of NULL. Note that Dana gets `''`: COALESCE skips **only** NULL.

**NULLIF(a, b)** returns NULL when a equals b, and a otherwise. It turns a placeholder value into NULL:

```sql
COALESCE(NULLIF(mobile, ''), landline, 'none')   -- Dana: 22-777
```

Its other classic use is safe division: `sales / NULLIF(visits, 0)` gives NULL when visits is 0, instead of an error that stops the query.

**IFNULL and ISNULL** are two-value versions of COALESCE that only some databases have: IFNULL in MySQL and SQLite, ISNULL in SQL Server. PostgreSQL has neither. COALESCE is the SQL standard, takes any number of values and works everywhere, so prefer it.

> "IS NULL tests for missing values. COALESCE returns the first non-NULL argument, so COALESCE(x, 0) replaces NULL with 0. NULLIF(a, b) returns NULL when a equals b, handy for avoiding division by zero. IFNULL and ISNULL are two-argument, vendor-specific versions of COALESCE."
