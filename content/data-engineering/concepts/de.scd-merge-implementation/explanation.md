Loading an **SCD Type 2** dimension incrementally means: take only today's changed rows and turn them into closed and new versions.

Why care: "How would you load a Type 2 dimension incrementally?" is a senior interview question. A naive load creates duplicate current rows or loses history.

**The input.** Change data capture (CDC) or an incremental extract lands today's changes in a **staging table**, one row per customer (keep only the latest change per key), with a `load_date`. Each staged row falls into one of three groups, compared with the dimension's current row:
- **changed**: a tracked attribute differs, so the old version must close and a new one open;
- **new**: no current row exists, so a first version opens;
- **unchanged**: nothing to do.

**Statement 1: close changed versions.**

```sql
MERGE INTO dim_customer d
USING stg_customer s
  ON d.customer_id = s.customer_id AND d.is_current
WHEN MATCHED AND d.city IS DISTINCT FROM s.city THEN
  UPDATE SET valid_to = s.load_date, is_current = FALSE;
```

`IS DISTINCT FROM` is a "not equal" that treats two NULLs as equal, so a missing value does not look like a change.

**Statement 2: open new versions.**

```sql
INSERT INTO dim_customer (customer_id, city, valid_from, valid_to, is_current)
SELECT s.customer_id, s.city, s.load_date, DATE '9999-12-31', TRUE
FROM stg_customer s
WHERE NOT EXISTS (SELECT 1 FROM dim_customer d
  WHERE d.customer_id = s.customer_id AND d.is_current);
```

After statement 1, changed keys no longer have a current row, and new keys never had one. So this one rule inserts exactly the **changed and new** keys and skips the unchanged ones.

**Why two statements?** A changed key needs two actions, an update and an insert, but in a MERGE a matched row can only be updated or deleted, not also inserted. Close first, then insert.

**Make it safe.**
- Run both statements in **one transaction**, so no reader sees a customer with zero or two current rows.
- Rerunning the same batch is harmless: nothing differs any more, and every key already has a current row. The load is **idempotent**.
- A deleted customer: close the current row and insert nothing.

> I land the day's changes in staging, one row per key. A MERGE closes current rows whose tracked columns changed, then an INSERT opens a new current row for every staged key with no current row. Both run in one transaction, and a rerun changes nothing.
