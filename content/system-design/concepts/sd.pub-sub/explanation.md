**Publish/subscribe (pub/sub)** is a messaging style where a sender **publishes** an event to a **topic**, a named channel, and every **subscriber** of that topic receives its own copy.

Why care: "queue vs pub/sub?" is one of the most common messaging questions. The answer decides whether a message is shared out as work or broadcast as news.

**The example.** When an order is placed, three services must react.

```text
Orders  --publish-->  topic "order-placed"
                         |-- copy --> Email      sends a receipt
                         |-- copy --> Analytics  updates charts
                         '-- copy --> Inventory  reduces stock
```

Orders publishes one event, "order #7 placed". It does not call Email, Analytics or Inventory, and it does not know they exist. Each subscriber gets the event and does its own job.

**Queue vs pub/sub.**
- A **queue** gives each message to **one** worker. Adding workers splits the work, so the total gets done faster.
- **Pub/sub** gives each event to **every** subscriber. Adding a subscriber adds one more reaction to the same event.

**Why teams like it.**
- **Loose coupling.** A new Loyalty service that awards points just subscribes. Orders does not change, and nobody redeploys it.
- **Independent pace.** Each subscription keeps its own line of events. If Analytics is slow, only its copies pile up; Email and Inventory stay current. If Analytics is down, its events wait for it.
- **Both at once.** A subscriber can run several workers that share its copy of the stream, like competing consumers on a queue. So you broadcast between services and share work inside each one.

**What to watch.**
- A new subscriber usually receives events only from the moment it subscribes, unless the system stores old events for replay.
- Nobody waits for the subscribers, so the publisher cannot know when, or whether, each reaction finished. Flows that need an answer still need a direct call.
- With many services reacting to many events, it gets harder to trace what happened after one order. Good event names and tracing help.

> A queue gives each message to one worker, to share work. Pub/sub gives each event to every subscriber, so several services can react independently, and new subscribers join without changing the publisher.
