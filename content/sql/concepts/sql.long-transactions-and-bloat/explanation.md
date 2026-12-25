Under MVCC (multi-version concurrency control), an `UPDATE` does not overwrite a row: it writes a **new version** and leaves the old one in place, so transactions that started earlier can still read it. A `DELETE` likewise leaves the row behind, marked as deleted. Once no transaction can need an old version any more, it is a **dead row**: wasted space.

Why care: "Why are long-running transactions harmful?" is a common mid-level question. The answer most people miss is **bloat**.

**VACUUM cleans up.** `VACUUM` is the cleanup job that finds dead row versions and marks their space as free, so new rows can reuse it. PostgreSQL runs it in the background (**autovacuum**), so a busy table normally stays about the same size.

**The rule that causes trouble.** VACUUM may only remove a dead version if **no open transaction could still need it**. Its cut-off is simple: any version that died **after the oldest still-open transaction began** is kept.

Now picture a report that starts at 09:00 and runs for an hour, or a session that ran `BEGIN`, changed something and then sat idle without `COMMIT`. Meanwhile the application keeps updating rows:

```sql
UPDATE orders SET amount = amount + 1 WHERE id = 101;  -- many times
VACUUM (VERBOSE) orders;
-- ... dead but not yet removable
```

Every update leaves one more dead version that VACUUM reports as **dead but not yet removable**. The table and its indexes grow, and scans must step over the dead rows, so queries slow down.

When the old transaction finally ends, the next VACUUM removes all of those dead versions at once. The space is reused for new rows, but the file usually does **not shrink** back; only a full rewrite of the table does that.

**Other harm.** A long transaction also keeps holding any locks it took, so other sessions that want those rows wait behind it.

**What experienced engineers do.**
- Keep transactions short: do slow work (API calls, user input) **outside** them.
- Do not leave sessions idle inside a transaction; set a timeout that ends such sessions (`idle_in_transaction_session_timeout`).
- Watch for the oldest open transactions and run long reports on a replica (a read-only copy of the database).

> Updates and deletes leave dead row versions that VACUUM cleans up, but it cannot remove anything that died after the oldest open transaction started. One long transaction therefore lets dead rows pile up, so tables and indexes bloat and queries slow down; it also holds its locks. Keep transactions short.
