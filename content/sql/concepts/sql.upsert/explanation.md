An **upsert** (update + insert) means: insert this row, but if a row with the same key already exists, update that row instead. It is one statement, not two.

Why care: syncing data ("store the latest city for each customer") needs this all the time, and "insert or update if it exists" is a classic interview question.

```sql
-- customers: 1 Asha Pune · 2 Ben London · 3 Chen Pune · 4 Dana Austin
INSERT INTO customers (id, name, city)
VALUES (2, 'Ben', 'Paris');
-- ERROR:  duplicate key value violates unique constraint "customers_pkey"

INSERT INTO customers (id, name, city)
VALUES (2, 'Ben', 'Paris')
ON CONFLICT (id) DO UPDATE
SET city = EXCLUDED.city;
-- INSERT 0 1   (Ben's row now says Paris)
```

**How it works.** The database tries the insert first. The primary key on `id` notices that id 2 already exists: that is the **conflict**. Without `ON CONFLICT`, the statement fails. With it, the database runs the `UPDATE` on the existing row instead. `EXCLUDED` is the name for the row you tried to insert, so `EXCLUDED.city` is `'Paris'`. If the id is new, say 5, there is no conflict and the row is simply inserted.

Two choices after `ON CONFLICT (id)`:
- `DO UPDATE SET ...` changes the existing row.
- `DO NOTHING` skips the new row and keeps the old one.

**It needs a unique rule.** The column in `ON CONFLICT (...)` must have a UNIQUE constraint or be the primary key. That rule is how the database detects "this row already exists".

**Why not SELECT first, then INSERT or UPDATE?** Two programs can both run the SELECT, both see "no row", and both insert. One of them then fails with a duplicate-key error. The upsert does the check and the write in one statement, so this race (two programs interfering in timing) cannot slip through.

**MERGE** is the standard SQL form, also available in PostgreSQL: `MERGE INTO customers USING ... ON ... WHEN MATCHED THEN UPDATE ... WHEN NOT MATCHED THEN INSERT ...`.

> An upsert inserts a row or, if its key already exists, updates it, in one statement: INSERT ... ON CONFLICT (key) DO UPDATE SET col = EXCLUDED.col in PostgreSQL, or MERGE. It relies on a unique key and avoids the race of a separate check.
