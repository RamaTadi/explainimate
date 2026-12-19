In Kafka, events are grouped by subject into **topics**. A **topic** is a named stream, such as `orders` or `page_views`.

**One long log does not scale.** If a topic were a single log on a single server, every write and every read would go through that one machine. That caps how fast you can write and read.

**So each topic is split into partitions.** A **partition** is one append-only log: events go on its end and are never changed. A topic with 3 partitions is really 3 separate logs. Each partition numbers its events from 0 by itself, so "offset 1" only means something together with a partition.

```text
topic orders
  partition 0:  e1  e4
  partition 1:  e2  e5
  partition 2:  e3  e6
```

**Why partitions help.**
- **Parallel writes**: the partitions of one topic can live on different servers (brokers), so the load is spread out.
- **Parallel reads**: different consumers can each read a different partition at the same time. The number of partitions is the most consumers that can share one topic's work.

**The catch: order is per partition.** Inside one partition, events are read in exactly the order they were written. Across partitions there is no order at all. A consumer reading all three partitions above might see e1, e2, e4, e3, e6, e5. Each partition is still in order (e1 before e4, e2 before e5), but the topic as a whole is not.

That matters when events about one thing must stay in order. If "order 42 paid" lands in partition 0 and "order 42 shipped" lands in partition 1, a reader may see shipped before paid. The fix is to send all events about the same thing to the same partition. A producer does this by giving each event a **key**, such as the order id. Events with the same key always go to the same partition (the producer lesson shows how).

**Choosing the count.** More partitions mean more parallelism, but also more files and more work for the cluster. Teams pick enough for the reading parallelism they expect.

> A topic is a named stream split into partitions. Each partition is an ordered, append-only log with its own offsets, so partitions spread load across brokers and let consumers read in parallel. Order is guaranteed only within a partition, so related events share a key.
