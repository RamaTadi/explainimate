Every column in a table has a **data type**: the kind of value it may hold, such as a whole number, a piece of text or a date. You choose it when you create the table, and the database **rejects any value that does not fit**.

Why care: types stop bad data at the door, and interviewers love "CHAR vs VARCHAR?" and "which type would you use for money?"

```sql
CREATE TABLE orders (
  id          INTEGER,
  customer_id INTEGER,
  amount      NUMERIC(10, 2),
  ordered_on  DATE
);

INSERT INTO orders VALUES (106, 2, 'abc', '2026-03-02');
-- ERROR: invalid input syntax for type numeric: "abc"
```

The row never gets in. A spreadsheet would have stored `abc` happily, and every total built on that column would break later.

**The types you will use most**

- **Whole numbers:** `INTEGER`, for ids, counts and quantities.
- **Exact decimals:** `NUMERIC(p, s)`, also spelled `DECIMAL`. `NUMERIC(10, 2)` holds up to 10 digits, 2 of them after the decimal point, and stores them exactly. Use it for **money**.
- **Approximate decimals:** `REAL` and `DOUBLE PRECISION`, called **floating-point** types. They are fast and fine for measurements such as temperatures, but they store most decimals as a tiny bit off.
- **Text:** `VARCHAR(n)` holds up to `n` characters; a longer value is rejected. `CHAR(n)` always holds exactly `n`, padding short values with spaces, so it only suits fixed-length codes. `TEXT` has no length limit.
- **Dates and times:** `DATE` for a calendar day, `TIMESTAMP` for a date plus a time. An impossible date such as `'2026-02-30'` is rejected.
- **Yes/no:** `BOOLEAN`, which holds `true` or `false`.

**Why money is never a float.** Floating-point numbers are stored in binary, where a value like 0.1 cannot be written exactly, just as 1/3 cannot be written exactly in decimal. Add 0.1 and 0.2 in a `DOUBLE PRECISION` column and you get `0.30000000000000004`. Over thousands of payments those crumbs become wrong totals. A `NUMERIC` column adds the same values and gets exactly `0.3`.

**Choosing well:** pick the narrowest type that fits the meaning. A date stored as text cannot be compared as a date; a price stored as a float will not add up exactly.

> "Each column has a data type and the database rejects values that don't fit. INTEGER for counts, NUMERIC for money because it's exact, floats for measurements, VARCHAR for text with a limit, CHAR only for fixed-length codes, DATE/TIMESTAMP for time, BOOLEAN for yes/no."
