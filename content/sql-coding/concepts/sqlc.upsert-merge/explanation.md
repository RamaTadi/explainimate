**Problem.** `staging` is a helper table that holds newly arrived data. Load it into `products`: update products that already exist and insert the new ones.

`products` before:

| id | name | price |
|---|---|---|
| 1 | Pen | 2 |
| 2 | Mug | 8 |
| 3 | Bag | 30 |

`staging`:

| id | name | price |
|---|---|---|
| 2 | Mug | 9 |
| 3 | Bag | 30 |
| 4 | Cap | 15 |

`products` after: Pen 2, Mug **9**, Bag 30, **Cap 15**.

**Solution (PostgreSQL)**

```sql
INSERT INTO products (id, name, price)
SELECT id, name, price
FROM staging
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name,
    price = EXCLUDED.price;
```

**The idea.** The database tries to insert each staging row. If its `id` already exists, that is a conflict, and the existing row is updated instead. `EXCLUDED` means the row that could not be inserted. This needs a primary key or unique constraint on `id`. Running the load twice gives the same table, so it is safe to repeat.

**The same with `MERGE`**, the standard SQL form:

```sql
MERGE INTO products AS p
USING staging AS s ON p.id = s.id
WHEN MATCHED THEN
  UPDATE SET name = s.name, price = s.price
WHEN NOT MATCHED THEN
  INSERT (id, name, price) VALUES (s.id, s.name, s.price);
```

**Trap: duplicates in staging.** If `staging` holds `id` 4 twice, PostgreSQL stops with `ON CONFLICT DO UPDATE command cannot affect row a second time`, and nothing is loaded. Keep one row per `id` first.

**Listed in public interview-prep sources:** data engineer roles. Sources: [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [geeksforgeeks.org](https://www.geeksforgeeks.org/sql/sql-interview-questions/), [internshala.com](https://internshala.com/blog/sql-coding-interview-questions/).

> I insert from staging with ON CONFLICT on the key and update from EXCLUDED, or use MERGE, after making sure staging has only one row per key.
