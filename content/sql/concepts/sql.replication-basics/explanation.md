**Replication** keeps live copies of a database on other servers. One server, the **primary**, accepts every write. The other servers, **replicas**, receive each change and apply it, so they hold the same data.

**Why care.** One server can only answer so many queries, and if it dies the app stops. Copies let you spread reads over several machines and survive a crash.

**How it works.**

1. The app sends every `INSERT`, `UPDATE` and `DELETE` to the primary.
2. When a transaction commits, the primary records the change in its **log of changes** (a list of every change, in order) and streams that log to the replicas.
3. Each replica replays the log in the same order, so it reaches the same state.
4. The app sends reads to the replicas. Each replica added adds capacity for reads: this is **read scaling**. Writes do not scale this way, because they all still go to the one primary.

**The catch: replication lag.** Usually the primary confirms a commit **without waiting** for replicas (asynchronous replication). For a short moment, a replica is behind.

```sql
-- on the primary
UPDATE customers SET city = 'Mumbai' WHERE id = 1;

-- a moment later, on a replica that has not caught up
SELECT city FROM customers WHERE id = 1;
-- Pune   (old value)
```

The user just changed their city, reloads, and sees the old one.

**Fixes and trade-offs.**

- Read your own writes: after a user writes, send that user's reads to the primary for a short while.
- **Synchronous replication**: the commit waits until a replica confirms it has the change. No gap for that replica, but every write is slower.

**Failover.** If the primary dies, a replica is **promoted** to be the new primary and the app points its writes there. With asynchronous replication, the last few changes not yet copied can be lost.

**Not a backup.** A mistaken `DELETE` or `DROP TABLE` on the primary is copied to every replica within moments. You still need backups.

> "Replication copies one primary's changes to replicas by streaming its change log. Writes go to the primary; reads spread over replicas, and a replica can be promoted on failure. Asynchronous replicas lag slightly, so a read right after a write may be stale. It is not a backup."
