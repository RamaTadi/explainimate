When producers add work faster than consumers can finish it, the queue between them grows without limit. **Backpressure** and **load shedding** are the two ways to stop that.

Why care: "what happens if producers are faster than consumers?" and "what do you do when you're overloaded?" are standard follow-ups once a design has a queue.

**The problem in numbers** (illustrative). A producer adds 100 messages a second; the consumer finishes 60. **Queue depth**, the number of messages waiting, grows by 40 every second:

```text
after 1 minute: depth = 40 x 60 = 2,400 messages
a new message waits: 2,400 / 60 per second = 40 seconds
```

Every extra minute adds 40 more seconds of waiting. Eventually the queue runs out of memory or disk and fails, often losing the waiting work.

**A bigger queue is not a fix.** It holds more messages, but depth still grows by 40 a second. It only delays the failure and makes the waits longer first.

**Bound the queue, then choose what happens when it is full.**

- **Backpressure.** The full queue pushes back on the producer: adding a message blocks until there is room, or an API answers `429 Too Many Requests` so the caller slows down and retries later. The producer is forced down to the consumer's pace. Nothing is dropped, but callers wait, and the pressure travels back toward the source.
- **Load shedding.** The system rejects the excess quickly, for example with `503 Service Unavailable`, instead of accepting work it cannot finish in time. Shed the **least important** work first: drop analytics events before payment requests. A fast "no" is better than a slow timeout, because it frees the caller to retry later or degrade gracefully.
- **Add consumers.** If the consumers are the bottleneck, running more of them raises the outflow; at 120 a second the backlog drains. It does not help if they all depend on one saturated database.

In practice systems combine them: autoscale consumers, use backpressure for short bursts, and shed load when the overload lasts.

**What to watch.** Monitor queue depth and the age of the oldest message. A depth that keeps rising is the early warning that inflow exceeds outflow.

> If producers outpace consumers, queue depth and waiting time grow until something breaks, and a bigger queue only delays it. Bound the queue, then push back on producers, shed the least important load, or add consumers when they are the bottleneck.
