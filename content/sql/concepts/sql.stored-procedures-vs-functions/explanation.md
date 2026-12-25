A **function** and a **stored procedure** are both named pieces of SQL that you save **inside the database** and then run by name, like a saved recipe. The difference is how you use them: a function **gives back a value** that you use inside a query; a procedure is a **step you run** to get a job done.

Why care: "What is the difference between a stored procedure and a function?" is a classic question.

**A function** takes inputs and returns a value:

```sql
CREATE FUNCTION with_tax(amount NUMERIC)
RETURNS NUMERIC
LANGUAGE sql
AS $$ SELECT ROUND(amount * 1.18, 2) $$;

SELECT id, with_tax(amount) FROM orders;
-- 101 | 35.40
-- 102 | 14.75 ...
```

`RETURNS` says what kind of value comes back. The text between `$$` and `$$` is the body. Because it returns a value, it can sit anywhere a value can: in `SELECT`, `WHERE` or `ORDER BY`, and it runs once for each row.

**A procedure** does a job and is started on its own with `CALL`:

```sql
CREATE PROCEDURE archive_order(order_id INT)
LANGUAGE sql
AS $$
  INSERT INTO archived_orders
  SELECT * FROM orders WHERE id = order_id;
  DELETE FROM orders WHERE id = order_id;
$$;

CALL archive_order(103);
```

Order 103 is copied to `archived_orders` and removed from `orders`, two statements in one call. A procedure does not return a value, so it cannot be used inside a query: `SELECT archive_order(102);` fails with `ERROR: archive_order(integer) is a procedure` and the hint `To call a procedure, use CALL.` A procedure may also commit its work part-way through, which a function cannot.

| | function | procedure |
|---|---|---|
| run with | inside a query | `CALL` |
| gives back | a value | nothing (does a job) |
| typical use | a calculation | a multi-step change |

**Why keep logic in the database at all?** Every application gets the same rule from one place, and a multi-step job runs next to the data without a network trip per step. The cost: that code is harder to version, test and debug than application code, and the logic ends up split between two places. Experienced engineers keep it for small, data-close rules.

> A function returns a value and is used inside a query, like `with_tax(amount)`. A procedure is run as its own step with `CALL` to perform a job such as a multi-step update, and returns no value.
