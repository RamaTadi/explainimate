The **SNS + SQS fan-out pattern** sends one event to many consumers reliably. The publisher sends the event once to an SNS topic. Each consuming service has **its own SQS queue** subscribed to that topic. SNS copies the event into every queue, and each service reads from its own queue at its own pace.

Why care: "How do you send one event to many consumers reliably?" is a classic question, and this pattern is the standard AWS answer.

**The example.** An "order placed" event must reach billing, inventory and analytics.

```text
order service -> SNS topic "order-placed"
                   |-> billing-queue   -> billing service
                   |-> inventory-queue -> inventory service
                   |-> analytics-queue -> analytics service
```

**Why not subscribe the services to SNS directly?** SNS pushes and does not store. If inventory's endpoint is down, SNS retries for a while and then the copy is lost. A queue in front of each service fixes that.

**What each queue gives its consumer.**
- **A durable buffer.** If inventory is down for an hour, its copies wait in inventory-queue. Billing and analytics are not affected at all.
- **Independent retries.** A failed message reappears only in that consumer's queue, after its visibility timeout, and its own **dead-letter queue** catches repeated failures.
- **Independent speed and scaling.** Analytics can run one slow worker while billing runs twenty fast ones.
- **Easy additions.** A new fraud-check service subscribes a new queue. The publisher and the other consumers do not change.

**Setup in practice.** Each queue needs an **access policy** that allows the topic to send messages to it, and you create one subscription per queue. A **filter policy** on a subscription lets a queue receive only the events it cares about.

**The trade-off.** You run one queue per consumer to monitor, and every queue can still receive a message twice, so each consumer should be **idempotent** (handling a repeat does no harm). If one consumer needs strict order, use FIFO topics and queues.

> Publish each event once to an SNS topic and give every consumer its own SQS queue subscribed to it. SNS copies the event into each queue; each consumer then processes, retries and scales independently, and a new consumer just subscribes a new queue.
