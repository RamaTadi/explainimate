An incremental load needs to know where it stopped last time. The usual answer is a **high-water mark**: the largest `updated_at` value it has already loaded. `updated_at` is a column the source sets to the current time whenever a row is written.

Why care: most scheduled loads work this way, and interviewers ask what makes it miss rows.

**The loop.** Each run does three things:

```sql
-- 1. read rows written after the mark (the mark is stored in a small state table)
SELECT * FROM src.orders WHERE updated_at > '09:10';
-- 2. merge them into the target by id: update ids that exist, insert new ids
-- 3. only after the merge succeeds, save the new mark = max(updated_at) loaded
```

Example: run 1 loads orders 1, 2, 3 and sets the mark to 09:10. Then order 4 arrives at 09:20 and order 2 is changed at 09:25. Run 2 reads rows after 09:10, merges orders 4 and 2, and moves the mark to 09:25.

Saving the mark **after** the load matters. After a crash, the next run simply rereads the same rows, and the merge makes that harmless.

**When the timestamp lies.** Suppose a transaction (a group of database changes that becomes visible all at once, on commit) writes order 5 at 09:22 but only commits at 09:31. Run 2 at 09:30 could not see it and set the mark to 09:25. Run 3 reads rows after 09:25. Order 5 says 09:22, so it sits **behind the mark** and is never loaded. No error, just a missing row.

The same silent gap appears when:

- an application changes a row without updating `updated_at`;
- two servers' clocks disagree;
- a row is deleted, so there is nothing left to read.

**The fix: a lookback window.** Read a little before the mark, for example `updated_at > mark - 15 minutes`. Late rows are caught, and the merge by id turns re-read rows into harmless updates, not duplicates. For deletes, or timestamps you cannot trust at all, use change data capture (reading the database's own change log) or a periodic full reload.

> I keep a high-water mark of the max updated_at loaded, read rows above it, merge by key, then save the new mark. Late commits or untouched timestamps slip behind the mark, so I read with a lookback window and rely on the merge to absorb re-reads.
