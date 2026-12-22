**Competing consumers** are several consumers reading from the same queue, where each message goes to exactly one of them. It is the standard way to make a queue process more work.

Why care: "how do you scale consumers?" is a common follow-up once you add a queue to a design.

**The example.** A producer adds 30 messages a second. One consumer handles 10 a second (illustrative numbers). The **backlog**, the number of messages waiting, grows by 20 every second.

```text
1 consumer:   30 in, 10 out  -> backlog +20 every second
3 consumers:  30 in, 30 out  -> backlog steady
```

Start two more copies of the same consumer program, pointed at the same queue. Each one asks the queue for the next message. The queue hands m1 to one consumer, m2 to another, m3 to the third. No message is given to two consumers at once, so the work is split, not repeated. The producer changes nothing.

**How the queue keeps them apart.** When a consumer takes a message, the queue does not delete it yet. It **hides** it from the other consumers for a while. When the consumer finishes and sends an **acknowledgement (ack)**, "done", the queue deletes the message.

**What happens on a crash.** If the consumer dies before acking, the hiding period runs out and the message becomes visible again. Another consumer takes it. Nothing is lost. But if the first consumer had already done the work, such as sending an email, the work now happens **twice**. Consumers should therefore be safe to run twice on the same message.

**What you give up.**
- **Ordering.** m4 and m5 go to different consumers, and m5 may finish first. If order matters, for example for events about one customer, you need a design that keeps those messages on one consumer.
- **Local state.** Any consumer may receive any message, so consumers should keep no important data in their own memory. Keep it in a shared database instead.

**The limit.** More consumers help only while they are the bottleneck. If every consumer writes to the same database and that database is saturated, adding consumers just moves the queue there.

> To scale a queue, run several competing consumers on it. Each message goes to exactly one consumer; a message that isn't acknowledged comes back for another consumer. You gain throughput and lose strict ordering, so consumers should be stateless and safe to repeat.
