In an **event-driven** design, a service announces that something happened, an **event** such as `OrderPlaced`, and carries on. Other services react on their own.

Why care: "When do you choose SQS vs SNS vs Kinesis vs EventBridge?" and "Design an order-processing flow" are classic senior AWS questions.

**The problem with direct calls.** At checkout, the order service calls billing, then stock, then email, and waits for each. If the email service is slow or down, checkout fails, even though the order itself was fine.

**The event-driven version.**

1. The order service saves the order and publishes **one** event to an **EventBridge** event bus, then answers the customer at once.
2. **Rules** on the bus match events by their content and send copies to targets: billing, stock, email.
3. Billing and stock each get their own **SQS queue** in front of their **Lambda** function. The queue absorbs spikes, retries failed messages and moves repeated failures to a **DLQ** (dead-letter queue).
4. Customer notifications go through an **SNS** topic, which pushes to email and SMS subscribers.
5. If email is down, its messages wait and retry; billing and stock carry on. To add analytics later, add a rule: the order service does not change.

**Choosing the pipe.**

- **SQS**: a work queue. Each message is processed by one consumer; buffers load and retries.
- **SNS**: simple fan-out. Pushes a copy to every subscriber (queues, Lambda, email, SMS).
- **EventBridge**: an event router. Content-based rules, many AWS and partner sources, archive and replay.
- **Kinesis**: a high-volume ordered stream. Many readers each move through the same log at their own pace and can replay it.

**The trade-offs.** The system becomes **eventually consistent**: for a moment the order exists but is not billed yet. Delivery is at-least-once, so consumers must be **idempotent**. Tracing is harder, so pass a **correlation ID** with every event. When steps must happen in a strict sequence with undo on failure, such as payment before shipping, use an **orchestrator** like Step Functions instead of loose events.

> Publish a fact once; let EventBridge rules or SNS fan it out, give each consumer its own SQS queue and DLQ, and process with Lambda. Services scale and fail independently and new consumers need no producer change. Pay for it with eventual consistency, idempotent consumers and correlation IDs for tracing.
