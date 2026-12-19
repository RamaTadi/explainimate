A stateful stream job must remember things between events, such as a running count of views per page. That memory is its **state**. **Checkpointing** is how the state survives a crash.

Why care: "How does a streaming job keep its state across restarts?" is a standard senior streaming question.

**Where state lives.** The job keeps its state in a **state store**: a key-value table, here page to count, held in the worker's memory or local disk so updates are fast. Fast, but fragile: if the machine dies, the counts die with it.

**The checkpoint.** Every few seconds or minutes the engine writes a **checkpoint** to durable storage, such as object storage. It holds two things, saved as one unit:

1. a snapshot of the state, e.g. `{home: 3, cart: 1}`;
2. the **position** in the input it covers, e.g. "next read offset 4" in a Kafka partition (an offset is a message's position in the log).

**The crash.** The job keeps going: events 4 and 5 make the live counts `{home: 4, cart: 2}`. Then the worker crashes.

**The restore.** The restarted job loads the checkpoint's state `{home: 3, cart: 1}` and rewinds the input to offset 4, the offset saved **with** that state. It reads 4 and 5 again. Because the restored state did not include them yet, each is counted exactly once, and the counts end up the same as if the crash never happened.

**Why the two must match.** Restore state from offset 4 but resume reading at 6, and events 4 and 5 are lost. Keep the live state but rewind to 4, and they are counted twice.

In Spark you only name the place to keep checkpoints:

```python
(counts.writeStream
    .format("console")
    .outputMode("update")
    .option("checkpointLocation", "s3://lake/chk/page_counts")
    .start())
```

**One catch.** Results the job wrote out after the checkpoint may be written again during the replay. Make the sink **idempotent**, for example an upsert keyed by page, so a repeat changes nothing.

> Stream state lives in a fast local state store. The engine periodically checkpoints the state together with the input offset it covers to durable storage. On restart it restores both and replays from that offset, so every event is applied once; an idempotent sink handles repeated output.
