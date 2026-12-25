An **idempotent consumer** is a message consumer that gives the same result whether a message arrives once or several times. The usual way to build one is **deduplication**: remember the ids of messages already handled and skip repeats.

Why care: most queues deliver **at least once**, so after a crash or a lost acknowledgement the same message comes again. Without deduplication, a customer gets double points, two emails or a double refund.

**The example.** Message m7 says "add 10 points for Ana". It is delivered twice. A naive consumer adds 20.

The fix keeps a second table, `processed`, in the same database as the points, and does the check, the work and the record in **one transaction**:

```python
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE points (user TEXT PRIMARY KEY, total INT)")
db.execute("CREATE TABLE processed (id TEXT PRIMARY KEY)")
db.execute("INSERT INTO points VALUES ('ana', 0)")

def handle(msg):
    with db:  # one transaction: both changes commit, or neither
        done = db.execute("SELECT 1 FROM processed WHERE id = ?", (msg["id"],)).fetchone()
        if not done:
            db.execute("UPDATE points SET total = total + ? WHERE user = ?", (msg["points"], msg["user"]))
            db.execute("INSERT INTO processed VALUES (?)", (msg["id"],))

m7 = {"id": "m7", "user": "ana", "points": 10}
handle(m7)
handle(m7)  # the queue delivered m7 twice
print(db.execute("SELECT total FROM points").fetchone())  # (10,)
```

After `handle` returns, the consumer acknowledges the message, **including duplicates**. Otherwise the queue keeps sending the duplicate.

**Why one transaction matters.** Suppose the points update commits, then the consumer crashes before recording m7. The redelivery finds no record and adds the points again. Inside one transaction, a crash undoes both changes, so the retry does both, once.

**What it needs.**
- A **stable id** per message, set by the producer and kept on retries. A business key such as an order id works too.
- A **unique** id column, so two copies processed at the same moment cannot both insert.
- A cleanup job that deletes ids older than any possible redelivery.

When the work is naturally idempotent, such as "set order 9 to PAID", you may not need the table at all.

> At-least-once delivery means duplicates. An idempotent consumer stores each processed message id in the same transaction as its work, skips ids it has already seen and acks either way, which turns at-least-once delivery into exactly-once effects.
