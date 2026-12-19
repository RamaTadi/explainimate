A strong answer to "design a clickstream pipeline" clarifies requirements, follows **one event** from the app to the dashboard, then names every **failure point** and its fix.

**0. Clarify.** Peak clicks per second? How fresh must the dashboard be? Must counts be exact? How long are raw events kept?

**1. The event.** The app, the **producer**, sends each click with a unique `event_id`, the `user_id`, the `page` and the **event time**, when the click happened.

**2. Kafka.** Events land in a `clicks` topic split into partitions keyed by `user_id`. Each user's clicks stay in order; consumers read in parallel.

**3. The stream job.** A consumer group reads the partitions. It validates each event; one that cannot be parsed goes to a **dead-letter topic**, a side topic for failed events, instead of crashing the job.

**4. Windows and a watermark.** The job counts views per page in 1-minute windows by event time. A **watermark** makes each window wait a chosen delay, here 2 minutes, for late clicks before its count is final.

**5. The sink.** Each window's count is **upserted** into the serving table, keyed by `(page, window_start)`. The job saves its state and Kafka offsets in **checkpoints**, saved snapshots it restarts from.

**6. The archive.** Raw events are also copied to the data lake. Kafka keeps them only for a limited time; the lake lets you replay any day.

**The failure points.**

| failure | fix |
|---|---|
| producer retries send a click twice | `event_id` + idempotent upsert |
| malformed event | dead-letter topic + alert |
| click arrives very late | watermark; later ones go to a late-data output |
| job crashes | restart from checkpoint; rewrites hit the same keys |
| job falls behind (consumer lag grows) | alert on lag, add partitions and consumers |

The crash case is subtle: after a restart the job reprocesses events since its last checkpoint and rewrites some windows. Because the sink upserts by key, a rewritten count replaces the old one instead of adding to it.

Trade-off: a longer watermark delay is more accurate but slower.

> App events with a unique id and event time go to a partitioned Kafka topic. A stream job validates them, counts them in event-time windows with a watermark, and upserts into an idempotent sink, with checkpoints, a dead-letter topic, a raw archive, and lag alerts.
