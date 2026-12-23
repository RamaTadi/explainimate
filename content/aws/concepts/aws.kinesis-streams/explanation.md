**Kinesis Data Streams** is an AWS service for **streams**: an ordered log of records that keeps growing, such as clicks, payments or sensor readings. Producers append records; consumers read them. Unlike a queue, **reading does not delete anything**.

Why care: "Kinesis vs SQS?" and "What is a shard?" are standard questions for data-heavy AWS roles.

**Shards and partition keys.** A stream is split into **shards**, parallel lanes that each hold an ordered sequence of records. Every record carries a **partition key**, for example a user ID. Kinesis hashes the key (turns it into a number) to choose the shard, so the same key always lands in the same shard.

```python
kinesis.put_record(StreamName="clicks", Data=b'{"page": "/cart"}',
                   PartitionKey="user-A")
```

```text
shard 1: A1  C1  A2  A3      user A's records stay in order
shard 2: B1  B2              order across shards is not guaranteed
```

**Consumers keep their own position.** Records stay in the stream for the **retention period** (24 hours by default, extendable up to a year). Each consumer remembers how far it has read in each shard. So billing and analytics can both read every record, at different speeds, without affecting each other. If analytics had a bug, it can **rewind** its position and **replay** old records.

**Scaling.** Each shard takes a fixed amount of writes per second (about 1 MB or 1,000 records). For more throughput you add shards, or let on-demand mode do it. A single very popular key still goes to one shard, creating a **hot shard**, so pick keys that spread evenly.

**Kinesis vs SQS.**
- SQS: each message goes to one consumer and is deleted after processing; no replay; Standard queues don't keep order.
- Kinesis: records are kept for the retention period; many consumers each read everything; order is kept per shard; replay is possible.

Use SQS to hand out tasks to workers. Use Kinesis for high-volume event streams that several systems must process in order, such as real-time analytics.

> Kinesis Data Streams is a replayable log split into shards; the partition key picks the shard, so order is kept per key. Records are not deleted on read: each consumer tracks its own position and can replay. SQS hands each message to one consumer and deletes it.
