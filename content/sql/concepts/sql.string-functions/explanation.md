A **string function** takes a piece of text (a **string**) and returns a new piece of text. You use them in `SELECT` to clean, cut and join text.

Why care: real data is messy. Names arrive with stray spaces and random capitals, and reports want labels built from several columns. "How do you extract part of a string?" is a common fresher question.

The four you will use most:

```sql
SELECT TRIM('  asha rao  ');                -- 'asha rao'
SELECT UPPER('asha rao');                   -- 'ASHA RAO'
SELECT SUBSTRING('ASHA RAO' FROM 1 FOR 4);  -- 'ASHA'
SELECT 'Asha' || ' from ' || 'Pune';        -- 'Asha from Pune'
```

- **`TRIM`** removes spaces from both ends, never from the middle.
- **`UPPER`** and **`LOWER`** change every letter's case.
- **`SUBSTRING(text FROM start FOR length)`** cuts out a piece. Positions start at **1**, not 0, so `FROM 6 FOR 3` on `'ASHA RAO'` gives `'RAO'`: position 5 is the space. `LEFT(text, n)` is a shortcut for the first `n` characters.
- **`||`** joins (concatenates) strings. `CONCAT(a, b, ...)` does the same as a function.

**How they run.** A string function runs **once per row** and returns a new value for the result. The stored table is never changed. Functions can be nested, and the innermost runs first:

```sql
SELECT name || ' from ' || UPPER(city) AS label
FROM customers;
-- Asha from PUNE
-- Ben from LONDON
```

Here `UPPER(city)` runs first for each row, then `||` glues the pieces together.

**One trap: NULL.** NULL means "unknown". Joining text to an unknown gives an unknown, so `'Asha' || NULL` is NULL and the whole label disappears. `CONCAT` instead treats NULL as empty text: `CONCAT('Asha', NULL, '!')` is `'Asha!'`. Use `CONCAT` when a column might be NULL.

> String functions return a new value per row without changing the stored data: TRIM strips outer spaces, UPPER and LOWER change case, SUBSTRING cuts from a 1-based position, and || or CONCAT join text. || with NULL gives NULL; CONCAT skips NULLs.
