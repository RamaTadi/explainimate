**Replication** means keeping copies of the same data on several machines, so the data does not depend on any single one.

**Why care:** with one database server, its failure stops the whole app. It is a **single point of failure**. "What is replication and why do it?" is a standard fresher question, and so is "replication vs backup?".

**How it works.** One copy is the **primary**, the main copy that takes the changes. The other copies are **replicas**. Every change made on the primary is copied to each replica, so they all hold the same data:

```text
app writes "new order"  -> primary:   orders 1,205
                           replica 1: orders 1,205   (copied)
                           replica 2: orders 1,205   (copied)
```

**Why replicate. Four reasons:**

- **Availability.** If the primary's machine fails, a replica takes over and the app keeps working.
- **Durability.** If a disk or a whole machine is destroyed, the data still exists on another machine.
- **Read scaling.** Reads can be spread over all the copies, so one machine no longer carries every read.
- **Lower latency.** A replica in a far-away region serves nearby users with a shorter trip. **Latency** means the time a request waits for its answer.

**Replication is not a backup.** Replication copies **every** change, including mistakes. If someone runs this by accident:

```sql
DELETE FROM orders;
```

the delete reaches every replica within moments, and every copy is now empty.

A **backup** is a saved snapshot of the data at a moment in time, which you can restore later. It is the only way back from a mistake, a bug that corrupts data, or a question like "what did the data look like at 9:00?".

```text
replication protects against   machines and disks failing, too many reads
backups protect against        mistakes and corrupted data
```

A real system uses both.

> Replication keeps copies of data on several machines, so the data stays available when one fails, survives lost disks, spreads reads, and sits closer to users. It copies mistakes too, so it is not a backup; keep point-in-time backups as well.
