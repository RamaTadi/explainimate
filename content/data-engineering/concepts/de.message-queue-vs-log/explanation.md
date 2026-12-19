Streaming systems pass **messages** from a **producer** (the program that sends them, such as a web shop) to a **consumer** (the program that reads them, such as a billing service). A buffer sits between them, so neither waits for the other. That buffer comes in two shapes.

**A message queue deletes a message once it has been handled.** A consumer takes the message at the front, processes it, then sends an **acknowledgement** (an "ack": a note saying "done, you can forget it"). The queue then deletes it. If several workers read one queue, each message goes to just one of them, so the work is shared out.

```text
queue:  [m1 m2 m3 m4]  worker acks m1  ->  [m2 m3 m4]
```

**An event log keeps messages after they are read.** It is an append-only list: new messages go on the end and nothing is changed in place. Each message has a position number, called its **offset**: 0, 1, 2, and so on. A consumer does not remove anything. It only remembers the offset it should read next.

```text
log:    [m1 m2 m3 m4]   billing is at offset 2, analytics at offset 0
```

**Why it matters.** Because the log does not delete on read:
- Many consumers can read the same messages, each at its own pace, without slowing each other down.
- A consumer can **replay**: move its position back and read old messages again, for example after fixing a bug.
- Messages are removed only by a retention rule, such as "keep 7 days", not because someone read them.

A queue has none of this. Once m1 is acknowledged it is gone, so a team that starts reading tomorrow never sees it.

**Which to use.**
- Use a queue to share out jobs, where each job should run once on one worker: send this email, resize this image.
- Use a log for a stream of events that several systems need, or may need to read again: orders, clicks, database changes.

RabbitMQ and most cloud queues work as queues. Kafka works as a log.

> A queue gives each message to one consumer and deletes it on acknowledgement, which is good for sharing out work. A log keeps messages in order for a retention period; each consumer tracks its own offset, so many readers can read independently and replay.
