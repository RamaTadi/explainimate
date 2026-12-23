On AWS, a message can arrive **more than once**. That is not a bug to report; it is the guarantee you get, called **at-least-once delivery**. Correct systems are built so that a repeat does no harm.

Why care: "Why can SQS deliver a message twice?" and "how do you get ordering?" are standard mid-to-senior questions, and the real-world version is "customers were charged twice".

**How a duplicate happens.** A worker receives "charge order 42" from an SQS queue. The message is hidden for the **visibility timeout**. The worker charges the card, then crashes (or is simply too slow) before it **deletes** the message. The timeout ends, the message reappears, a second worker receives it and charges the card again. Lambda retrying a whole failed batch, a producer resending after a network timeout, and Kinesis consumers re-reading from their last saved position all cause the same effect.

**What each service promises.**

- **SQS standard**: at-least-once, order is best effort only.
- **SQS FIFO** (first in, first out): strict order **within a message group** (for example, one group per customer), and repeated *sends* with the same **deduplication ID** within five minutes are dropped. It still cannot stop the crash-before-delete repeat.
- **Kinesis**: strict order **within a shard** (records with the same partition key), at-least-once to consumers.
- **SNS and EventBridge**: at-least-once, no ordering on the standard versions.

Ordering is never global: it holds per group or per shard, which is also what lets these services run in parallel.

**The fix: idempotent consumers.** An operation is **idempotent** if doing it twice has the same effect as doing it once. Give every message a unique key (the message ID, or better a business key like `order-42`) and record it before acting:

```python
try:
    table.put_item(Item={"pk": "order-42"},
                   ConditionExpression="attribute_not_exists(pk)")
except client.exceptions.ConditionalCheckFailedException:
    return  # already handled: skip the repeat
charge_card(order_42)
```

The conditional write succeeds only for the first copy. For payments, also pass the same key to the payment provider as its idempotency key, so a crash between the two steps cannot double-charge either.

> AWS queues, topics and streams are at-least-once, so duplicates are normal. FIFO groups and Kinesis shards give order per key, never globally. Make consumers idempotent: dedupe on a message or business key with a conditional write, and pass that key to downstream APIs.
