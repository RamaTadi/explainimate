There are three ways to tell a join what matches. **`ON`** spells out the condition. **`USING`** is a shortcut when the matching column has the same name in both tables. **`NATURAL JOIN`** writes no condition at all and matches on every column name the two tables share, which is exactly what makes it risky.

Why care: "ON vs USING vs NATURAL JOIN?" is a common question, and a NATURAL JOIN can break silently months after it was written.

**The setup.** `addresses(customer_id, city)` holds each customer's delivery city. Both it and `orders` have a column called `customer_id`.

**1. ON: say it in full.**

```sql
SELECT o.id, o.amount, a.city
FROM orders AS o
JOIN addresses AS a
  ON o.customer_id = a.customer_id;   -- 4 rows
```

**2. USING: same name, written once.**

```sql
JOIN addresses AS a USING (customer_id);   -- same 4 rows
```

`USING (customer_id)` means "match where `customer_id` is equal on both sides". It only works when both tables use that exact name, and `SELECT *` then shows the column once instead of twice.

**3. NATURAL: no condition at all.**

```sql
FROM orders AS o
NATURAL JOIN addresses AS a;   -- same 4 rows... for now
```

The database looks for **every column name the two tables share** and matches on all of them. Today the only shared name is `customer_id`, so the result is the same.

**The trap.** Months later, someone adds an `id` column to `addresses`, a number for each address. Now the tables share two names, `customer_id` **and** `id`. The NATURAL JOIN silently starts requiring `o.id = a.id` too: an order id like 101 against an address id like 1. Nothing matches, so it returns **0 rows**, with no error. Nobody touched the query; a change to a table changed its meaning.

The `ON` and `USING` versions name their columns, so they keep returning the same four rows.

**Rule of thumb.** Write `ON` by default; it works for any condition and any column names. `USING` is a fine shortcut for same-named keys. Avoid `NATURAL JOIN` in real code: what it matches on is decided by column names you don't see in the query.

> "ON states the join condition explicitly, USING is shorthand for equality on same-named columns, and NATURAL JOIN matches on every shared column name automatically. NATURAL is risky because adding a same-named column silently changes the join."
