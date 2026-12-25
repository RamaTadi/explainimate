A **schema migration** changes a database's structure: adding, renaming or removing a column or table. Doing it with **zero downtime** means users never see errors while it happens.

**Why it is tricky.** In a rolling or canary deploy, **old and new versions of your code run at the same time**, against the same database. Say you rename `users.name` to `full_name` in one step:

```sql
ALTER TABLE users RENAME COLUMN name TO full_name;
```

New code is happy, but every old server still running `SELECT name FROM users` starts failing. And if the new code has a bug, you can't roll back: the old code no longer matches the table.

**Expand, migrate, contract.** Make the change in small steps, each one safe for whatever code is running at that moment:

1. **Expand.** Add the new column, empty: `ALTER TABLE users ADD COLUMN full_name TEXT;` Old code ignores it.
2. **Dual write.** Deploy code that writes **both** `name` and `full_name`, but still reads `name`. Old and new code can run side by side.
3. **Backfill.** Copy existing values into the new column **in small batches**:
   ```sql
   UPDATE users SET full_name = name
   WHERE id BETWEEN 1 AND 1000 AND full_name IS NULL;
   ```
4. **Switch reads.** Deploy code that reads `full_name`. Keep writing both, so rolling back to the previous version is still safe.
5. **Stop writing the old column** once no running code reads it.
6. **Contract.** Finally drop it: `ALTER TABLE users DROP COLUMN name;`

At every step, the code before and after works with the database as it is, so **each step can be rolled back on its own**. The cost is time: one rename becomes several deploys, maybe over days.

**Why small batches?** One huge `UPDATE` over millions of rows can lock rows for a long time, blocking users, and floods the copies that follow the main database: **replication lag**, the delay before followers see changes, grows, and reads from followers go stale. Batches with short pauses keep both small.

**Watch the locks too.** Some schema changes rewrite or lock a whole table while they run. Prefer changes your database can do quickly, such as adding a column with no default, and test the migration on a copy of production-sized data first.

> Zero-downtime migrations use expand and contract: add the new column, write to both, backfill in small batches, switch reads, stop writing the old one, then drop it. Because old and new code run together during deploys, every step must work with both versions, which also keeps each step reversible.
