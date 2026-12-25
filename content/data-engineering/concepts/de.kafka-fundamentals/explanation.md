**Apache Kafka** is a system for moving streams of events between programs. An **event** is a small record of something that happened: "order 42 placed", "user 7 clicked buy". Kafka stores them in order, on disk, for any number of readers.

**The problem it solves.** A company has many systems that produce events (the web shop, the payment service, a mobile app) and many that need them (the warehouse loader, fraud checks, search). Wiring each producer straight to each consumer makes a tangle. Kafka sits in the middle: producers write each event once, and every consumer reads from Kafka.

**How it works: it is a log.**
- A **producer** (a program that writes) appends events to a **topic**, a named stream such as `orders`.
- The topic is an append-only list kept on disk. Each event gets a position number, called its **offset**: 0, 1, 2, and so on.
- A **consumer** (a program that reads) **pulls** events at its own pace and remembers which offset it reached. Reading does not delete anything.

```text
topic orders:  [e0 e1 e2 e3 e4 e5]
fraud check      reads at offset 6  (live)
warehouse loader reads at offset 3  (a little behind)
nightly report   reads at offset 0  (runs once a day)
```

**What follows from that.**
- **Many independent readers.** A slow reader does not slow down a fast one, and a new team can start reading without touching the producers. This is publish/subscribe.
- **Replay.** Events are kept for a set time, called **retention** (for example 7 days), even after they are read. If a consumer had a bug, fix it, move its offset back and read the events again.
- **Scale and safety.** Kafka runs as a **cluster**: several servers, called **brokers**, that share the work and keep copies of the data, so losing one server loses no events. Later lessons cover how.

**What it is not.** Kafka is not a database you query with SQL, and it is not built for one-off jobs that one worker should take and delete. Teams use it for real-time pipelines, feeding warehouses and lakes, change streams from databases, and logs and metrics.

> Kafka is a distributed, durable event log. Producers append events to topics; consumers pull them at their own pace by offset. Events are kept for a retention period, so many systems can read the same stream independently and replay it.
