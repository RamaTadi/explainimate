`NULL` is a marker that means **no value is known** for this cell. The value may be missing, not yet decided, or not applicable. NULL is **not zero** and **not empty text**.

Why care: "what is NULL, and how is it different from 0 or an empty string?" is one of the most common SQL interview questions, and NULL causes many quiet bugs.

```sql
-- employees(name, bonus, nickname)
-- Asha  0     'Ash'
-- Ben   NULL  ''
-- Chen  500   NULL
```

**Three different things.**
- `0` is a **known number**: Asha's bonus is zero.
- `''`, the **empty string**, is **known text** with no characters: Ben has told us he has no nickname.
- `NULL` is **unknown**: Ben's bonus has not been decided, and nobody recorded Chen's nickname.

A good picture is a cell holding a question mark. You can't add to it or compare with it and get a definite answer.

**NULL spreads through arithmetic.** Unknown plus 100 is still unknown:

```sql
SELECT name, bonus + 100 FROM employees;
-- Asha 100 · Ben NULL · Chen 600
```

**A normal comparison never matches NULL.** `WHERE bonus = 0` returns only Asha. Ben's bonus might be 0, or might be 1000, so SQL cannot say yes and leaves him out. To find missing values, ask directly:

```sql
SELECT name FROM employees WHERE bonus IS NULL;   -- Ben
```

Writing `WHERE bonus = NULL` returns nothing at all; the next lesson explains why.

One database difference matters here: Oracle stores an empty string as NULL, so on Oracle the two cannot be told apart. Most other databases, including PostgreSQL, keep them separate.

> "NULL means the value is unknown or missing. It is not 0 and not an empty string. Any arithmetic with NULL gives NULL, `=` never matches it, and you test for it with IS NULL or IS NOT NULL."
