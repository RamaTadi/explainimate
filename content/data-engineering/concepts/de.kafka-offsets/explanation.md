Each partition of a Kafka topic is an append-only log. Every event in it gets a position number, called its **offset**: the first event is 0, the next is 1, and so on. Offsets only grow and are never reused.

**A consumer's place is just a number.** Kafka does not mark events as read or delete them. A consumer reads offset 0, then 1, then 2, and keeps a note in memory: "next, I read offset 3". That note is its position.

**Committing saves the place.** Memory is lost in a crash, so from time to time the consumer **commits** its offset: it tells Kafka "for me, the next offset to read is 3". Kafka stores that number for the consumer, inside Kafka itself, under the consumer's group name (a group is a team of consumers sharing the work). Note that the committed value is the **next** offset to read, not the last one read.

**Restart resumes from the commit.** For example:

```text
read 0, 1, 2   ->  commit 3
read 3, 4      ->  (no commit yet)
crash!
restart        ->  Kafka says "3"  ->  read 3, 4 again
```

Events 3 and 4 were processed twice, because the crash came between processing them and committing. Anything after the last commit is read again.

**When to commit is a choice.**
- **Commit after processing** (the usual choice): a crash can cause duplicates, but nothing is skipped. Make processing safe to repeat, for example by writing with an upsert keyed on the event id, so a duplicate changes nothing.
- **Commit before processing**: a crash right after the commit means those events are never processed. That is data loss, acceptable only for data you can afford to drop, like some metrics.

Many clients commit automatically every few seconds. That timing is not tied to your processing, so pipelines that must not lose data usually commit themselves, after the work is done.

**Offsets also make replay possible.** Because the events are still there, a consumer can move its offset back, for example to yesterday's position, and process the events again.

> An offset is an event's position in a partition. Consumers commit the next offset to read, and Kafka stores it per consumer group. After a restart a consumer resumes from the committed offset, so committing after processing can cause duplicates but not loss.
