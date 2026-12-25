Kafka does **not** delete a message when a consumer reads it. Each partition is a log that keeps messages until a cleanup rule removes them. There are two rules: **retention** (delete old data) and **log compaction** (keep only the latest value per key).

Why care: it decides whether a consumer that was down for a week can still catch up.

**Retention: delete by age or size.** On disk, a partition's log is split into **segments**: files that each hold a run of consecutive offsets. Only the newest segment, the active one, receives writes. When every message in an older segment is past the retention time (say, seven days), Kafka deletes that whole file. A size limit per partition works the same way.

```text
segment A: offsets 0-3   written 9 days ago  -> deleted
segment B: offsets 4-7   written 3 days ago  -> kept
segment C: offsets 8-9   active              -> kept
```

Deletion ignores consumers. A consumer that was offline longer than the retention time finds its old offsets gone and must start from the oldest message still there. The remaining messages keep their offsets: the log simply starts at 4 now.

**Log compaction: keep the latest value per key.** Some topics hold the current state of things, such as each user's address, keyed by user id. For these, a topic can use compaction instead. A background cleaner rewrites old segments and drops every message whose key appears again later:

```text
before: 0 u1=Pune  1 u2=Delhi  2 u1=Goa  3 u2=Agra
after:  2 u1=Goa   3 u2=Agra
```

Order and offsets are unchanged; there are only gaps. A message with a key and an empty value, a **tombstone**, means "this key is deleted"; after a while compaction removes the key completely.

A new consumer that reads a compacted topic from the start rebuilds the full current state, one value per key, without replaying every change ever made.

**Choosing.** Use retention for event streams such as clicks or orders, where old events eventually stop mattering. Use compaction for changelog topics, where you need the latest value of every key forever.

> Kafka keeps messages after they are read. Retention deletes whole old segments after a time or size limit, read or not. Compaction instead keeps at least the latest message per key, so the topic is a full snapshot of current state; a tombstone deletes a key.
