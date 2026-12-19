Across real systems, a message **will** sometimes be delivered twice. The practical way to get exactly-once **results** is at-least-once delivery plus an **idempotent sink**: a destination where writing the same event twice leaves the same result as writing it once. People call this **effectively once**.

Why care: "How do you get exactly-once?" is a classic senior streaming question, and the strong answer is "I don't trust delivery; I make the write idempotent."

**Why duplicates are unavoidable.** A consumer reads payments p1, p2 and p3, writes each to a database, and commits its offset only every few messages. It writes p2 and p3, then crashes before committing. On restart it resumes from the last committed offset, so p2 and p3 are delivered again. That is at-least-once working as designed: nothing lost, some things repeated.

**An append-only sink double counts:**

```sql
INSERT INTO payments (payment_id, amount) VALUES ('p2', 25);
-- replayed: a second p2 row, and the total is wrong
```

With amounts 10, 25 and 40, the total should be 75. After the replay it reads 140.

**An idempotent sink, keyed by the event's id:**

```sql
INSERT INTO payments (payment_id, amount) VALUES ('p2', 25)
ON CONFLICT (payment_id) DO NOTHING;
```

`payment_id` is the table's primary key, so it must be unique. The replayed p2 finds its id already there and is skipped. The total stays 75 however many times the stream is replayed. An upsert, `MERGE` or `ON CONFLICT ... DO UPDATE`, works the same way when later events update a row.

**The id must be stable.** It has to come from the event itself, created once by the source, such as a payment id. An id generated while processing, like a random value or the current time, differs on each replay and lets the duplicate through.

**The other option: commit output and offset together.** Some sinks store the consumer's offset in the same database transaction as the results. Either both are saved or neither is. On restart the consumer reads its offset from the sink, so it never re-applies a saved message. This needs a sink with transactions; the keyed write works almost anywhere.

> End to end, I assume at-least-once delivery and make the sink idempotent: every event has a stable unique id, and the sink inserts-if-absent or upserts by it, so replays change nothing. The alternative is storing the offset in the same transaction as the output.
